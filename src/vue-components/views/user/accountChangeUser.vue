<template>
    <div>
        <div class="container-fluid ui-page">
            <div class="ui-content account-title">
                <h2 class="ui-title"><span class="show-mobile">Asterics AAC - </span><span>{{ allUsersList.length > 0 ? $t('availableUsers') : $t('login') }}</span></h2>
                <ui-tag v-if="allUsersList.length > 0 && !hasActiveUser" variant="danger" icon="fas fa-user-slash" role="status">{{ $t('youAreNotLoggedIn') }}</ui-tag>
            </div>
            <div class="ui-content account-content">
                <div v-show="allUsersList.length > 0">
                    <div class="srow">
                        <div class="twelve columns saved-users ui-card saved-user-list">
                            <div class="srow saved-user" v-for="username in sortedUsers" :key="username">
                                <div class="saved-user-row" :class="username === activeUser ? 'loggedIn' : ''">
                                    <div class="saved-user-name d-flex align-items-center">
                                        <span class="ui-user-icon saved-user-icon" :title="$t(userIconTitle(username))">
                                            <i class="fas fa-user"></i>
                                        </span>
                                        <span class="saved-user-label d-flex flex-wrap align-items-center">
                                            <span class="ui-card-title ui-user-name">{{username}}</span>
                                            <ui-tag variant="success" v-show="username === activeUser">{{ $t('active') }}</ui-tag>
                                        </span>
                                    </div>
                                    <span class="ui-user-type saved-user-type">
                                        <i class="me-1" :class="savedLocalUsers.includes(username) ? 'fas fa-desktop' : 'fas fa-cloud ui-user-cloud'" aria-hidden="true"></i>
                                        {{ savedLocalUsers.includes(username) ? $t('userTypeLocal') : $t('userTypeCloud') }}
                                    </span>
                                    <div class="d-flex align-items-center justify-content-end saved-user-actions" v-show="hasValidMajorModelVersion(username)">
                                    <ui-button v-if="username !== activeUser" small class="saved-user-switch" @click="userToSwitch = username" :title="$t('changeUser')" :aria-label="$t('changeUser') + ': ' + username">
                                        <i class="fas fa-sign-in-alt" v-show="loginTryUser !== username"></i>
                                        <i class="fas fa-spinner fa-spin" v-show="loginSuccess == undefined && loginTryUser === username"></i>
                                        <i class="fas fa-times" v-show="loginSuccess == false && loginTryUser === username"/>
                                        <i class="fas fa-check" v-show="loginSuccess == true && loginTryUser === username"/>
                                        <span class="saved-user-switch-label ms-2">{{ $t('changeUser') }}</span>
                                    </ui-button>
                                    <ui-button
                                        variant="secondary"
                                        small
                                        icon-only
                                        @click="removeStoredUser(username)"
                                        :title="$t('logout')"
                                        :aria-label="$t('logout') + ': ' + username"
                                    >
                                        <i class="fas fa-unlink" aria-hidden="true"></i>
                                    </ui-button>
                                    </div>
                                    <div class="ui-text saved-user-incompatible" v-show="!hasValidMajorModelVersion(username)">
                                        <div>
                                            <i class="fas fa-exclamation-triangle"></i> <span>{{ $t('incompatibleDataModelVersion') }}</span>
                                        </div>
                                        <div>
                                            <i18n path="changeToLatestToOpen" tag="span">
                                                <template v-slot:latestLink>
                                                    <a class="ui-link" href="https://grid.asterics.eu/latest/#login">grid.asterics.eu/latest</a>
                                                </template>
                                            </i18n>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="account-actions-container">
                    <div class="row ui-gutter-16 account-actions" ref="accountActions">
                        <div class="col-12 account-action-col d-flex" v-for="action in userActions" :key="action.id">
                            <ui-card
                                class="flex-fill"
                                :icon="action.icon"
                                :icon-variant="action.iconVariant"
                                :icon-badge="action.iconBadge"
                                :title="$t(action.title)"
                                actions-align="center"
                            >
                                <p class="ui-text mb-3">{{ $t(action.text) }}</p>
                                <template #actions>
                                    <ui-button ref="cardButtons" @click="action.run">{{ $t(action.label) }}</ui-button>
                                </template>
                            </ui-card>
                        </div>
                    </div>
                </div>
                <!-- compact version of the cards while they are out of view (many users) -->
                <div class="quick-actions-anchor">
                    <div class="ui-card quick-actions" :class="{ visible: showQuickActions }">
                        <ui-button
                            v-for="action in userActions"
                            :key="action.id"
                            small
                            :variant="action.primary ? 'primary' : 'secondary'"
                            :title="$t(action.label)"
                            @click="action.run"
                        >
                            <i :class="action.barIcon" aria-hidden="true"></i>
                            <span class="ms-2" :class="{ 'hide-mobile': action.shortLabel }">{{ $t(action.label) }}</span>
                            <span v-if="action.shortLabel" class="ms-2 show-mobile">{{ $t(action.shortLabel) }}</span>
                        </ui-button>
                        <ui-button small icon-only variant="secondary" class="quick-actions-jump" :title="$t('goToAllOptions')" :aria-label="$t('goToAllOptions')" @click="scrollToActions">
                            <i class="fas fa-arrow-down" aria-hidden="true"></i>
                        </ui-button>
                    </div>
                </div>
            </div>
        </div>
        <ui-modal
            v-if="userToLogout"
            :title="$t('modalTitleLogoutUser')"
            icon="fas fa-sign-out-alt"
            @close="userToLogout = null"
        >
            <p>{{ logoutUserText }}</p>
            <template #footer>
                <ui-button variant="secondary" @click="userToLogout = null">{{ $t('cancel') }}</ui-button>
                <ui-button @click="confirmLogoutUser">
                    <i class="fas fa-sign-out-alt me-2"></i>{{ $t('logout') }}
                </ui-button>
            </template>
        </ui-modal>
        <ui-modal v-if="userToSwitch" :title="$t('changeUser')" @close="userToSwitch = null">
            <p>{{ $t('confirmSwitchUser') }}</p>
            <div class="ui-card ui-user-header">
                <span class="ui-user-icon"><i class="fas fa-user"></i></span>
                <span class="ui-card-title ui-user-name">{{ userToSwitch }}</span>
                <span class="ui-user-type">
                    <i class="me-1" :class="isLocalUser(userToSwitch) ? 'fas fa-desktop' : 'fas fa-cloud ui-user-cloud'" aria-hidden="true"></i>
                    {{ isLocalUser(userToSwitch) ? $t('userTypeLocal') : $t('userTypeCloud') }}
                </span>
            </div>
            <template #footer>
                <ui-button variant="secondary" @click="userToSwitch = null">{{ $t('cancel') }}</ui-button>
                <ui-button @click="confirmSwitchUser">
                    <i class="fas fa-sign-in-alt me-2" aria-hidden="true"></i>{{ $t('changeUser') }}
                </ui-button>
            </template>
        </ui-modal>
        <ui-modal v-if="showSignInModal" :title="$t('loginWithOtherUser')" @close="showSignInModal = false">
            <form class="ui-form" autocomplete="on" @submit.prevent @keydown.enter.prevent="loginPlain(user, password)">
                <label for="modalInputUser" class="ui-label">{{ $t('username') }}</label>
                <ui-input id="modalInputUser" type="text" name="username" class="sign-in-field" autocomplete="username" v-model="user"/>
                <div class="sign-in-collapse" :class="{ collapsed: savedUsers.includes(user) }">
                    <div>
                        <label for="modalInputPassword" class="ui-label">{{ $t('password') }}</label>
                        <ui-input id="modalInputPassword" type="password" class="sign-in-field" autocomplete="current-password" v-model="password"/>
                        <div class="d-flex align-items-center ui-checkbox">
                            <input type="checkbox" v-model="remember" id="modalInputRemember"/>
                            <label for="modalInputRemember"><span>{{ $t('rememberThisUserAndMakeItAvailableForOfflineUse') }}</span></label>
                        </div>
                    </div>
                </div>
                <p v-show="loginSuccess === false && loginTryUser === user" class="ui-error">
                    <i class="fas fa-times me-1"></i>{{ loginErrorCode | translate }}
                </p>
            </form>
            <template #footer>
                <ui-button variant="secondary" @click="showSignInModal = false">{{ $t('cancel') }}</ui-button>
                <ui-button :disabled="!user || (!savedUsers.includes(user) && !password)" @click="loginPlain(user, password)">
                    {{ savedUsers.includes(user) ? $t('changeUser') : $t('connectUser') }}
                    <i class="fas fa-spinner fa-spin ms-2" v-show="loginSuccess === undefined && loginTryUser === user"></i>
                </ui-button>
            </template>
        </ui-modal>
    </div>
</template>

<script>
    import {i18nService} from "../../../js/service/i18nService";
    import {loginService} from '../../../js/service/loginService.js';
    import {databaseService} from "../../../js/service/data/databaseService";
    import {localStorageService} from "../../../js/service/data/localStorageService";
    import {Router} from "../../../js/router";
    import {modelUtil} from "../../../js/util/modelUtil";
    import $ from '../../../js/externals/jquery';
    import { constants } from '../../../js/util/constants';
    import UiModal from '../../components/ui-modal.vue';
    import UiButton from '../../components/ui-button.vue';
    import UiInput from '../../components/ui-input.vue';
    import UiTag from '../../components/ui-tag.vue';
    import UiCard from '../../components/ui-card.vue';
    import { MainVue } from '../../../js/vue/mainVue';

    export default {
        components: { UiModal, UiButton, UiInput, UiTag, UiCard },
        props: [],
        data() {
            return {
                showSignInModal: false,
                userActions: [
                    {
                        id: 'signIn',
                        icon: 'fas fa-cloud',
                        iconVariant: 'primary',
                        title: 'connectExistingCloudUser',
                        text: 'connectExistingCloudUserText',
                        label: 'connectUser',
                        barIcon: 'fas fa-sign-in-alt',
                        primary: true,
                        run: () => {
                            this.showSignInModal = true;
                        }
                    },
                    {
                        id: 'createCloud',
                        icon: 'fas fa-cloud',
                        iconVariant: 'light',
                        iconBadge: 'fas fa-plus',
                        title: 'createNewCloudUser',
                        text: 'createNewCloudUserText',
                        label: 'createOnlineUser',
                        shortLabel: 'userTypeCloud',
                        barIcon: 'fas fa-plus',
                        run: () => this.toCreateUser(constants.USER_TYPES.ONLINE)
                    },
                    {
                        id: 'createLocal',
                        icon: 'fas fa-desktop',
                        title: 'createNewLocalUser',
                        text: 'createNewLocalUserText',
                        label: 'createLocalUser',
                        shortLabel: 'userTypeLocal',
                        barIcon: 'fas fa-plus',
                        run: () => this.toCreateUser(constants.USER_TYPES.OFFLINE)
                    }
                ],
                showQuickActions: false,
                cardsObserver: null,
                user: null,
                password: null,
                remember: true,
                loginTryUser: null,
                loginSuccess: null,
                loginErrorCode: null,
                savedUsers: [],
                savedOnlineUsers: [],
                savedLocalUsers: [],
                allUsersList: [],
                activeUser: null,
                userToLogout: null,
                userToSwitch: null
            }
        },
        computed: {
            hasActiveUser() {
                return this.allUsersList.includes(this.activeUser);
            },
            sortedUsers() {
                if (!this.hasActiveUser) {
                    return this.allUsersList;
                }
                return [this.activeUser, ...this.allUsersList.filter((user) => user !== this.activeUser)];
            },
            logoutUserText() {
                if (!this.userToLogout) {
                    return '';
                }
                let key = this.isLocalUser(this.userToLogout) ? 'CONFIRM_LOGOUT_USER_LOCAL' : 'CONFIRM_REMOVE_USER';
                return i18nService.t(key, this.userToLogout);
            }
        },
        watch: {
            loginSuccess(success) {
                if (success === true) {
                    this.showSignInModal = false;
                }
            }
        },
        methods: {
            toMain() {
                Router.toMain();
            },
            toCreateUser(type) {
                this.$emit('create-user', type);
            },
            scrollToActions() {
                let reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                this.$refs.accountActions.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
            },
            loginPlain(user, password) {
                let thiz = this;
                if (this.savedUsers.includes(user)) {
                    thiz.loginStored(user);
                    return;
                }
                if (!user || !password) {
                    return;
                }
                thiz.loginTryUser = user;
                thiz.loginSuccess = undefined;
                thiz.loginErrorCode = '';
                loginService.loginPlainPassword(user, password, this.remember).then(() => {
                    thiz.loginSuccess = true;
                    MainVue.setTooltip(i18nService.t('notificationLoggedIn', user), { msgType: 'success', closeOnNavigate: false, timeout: 6000 });
                    thiz.activeUser = user;
                    thiz.updateUserLists();
                    if (!thiz.allUsersList.includes(user)) {
                        thiz.allUsersList.unshift(user);
                    }
                }).catch((reason) => {
                    thiz.loginSuccess = false;
                    thiz.loginErrorCode = reason;
                });
            },
            loginStored(user) {
                let thiz = this;
                if (!user || (!thiz.savedUsers.includes(user) && loginService.getLoggedInUsername() !== user)) {
                    return;
                }
                thiz.loginSuccess = undefined;
                thiz.loginTryUser = user;
                thiz.loginErrorCode = '';
                loginService.loginStoredUser(user, true).then(() => {
                    thiz.loginSuccess = true;
                    thiz.activeUser = user;
                    thiz.updateUserLists();
                    MainVue.setTooltip(i18nService.t('notificationLoggedIn', user), { msgType: 'success', closeOnNavigate: false, timeout: 6000 });
                }).catch(reason => {
                    thiz.loginSuccess = false;
                    thiz.loginErrorCode = reason;
                });
            },
            isLocalUser(user) {
                return this.savedLocalUsers.includes(user);
            },
            userIconTitle(user) {
                if (this.isLocalUser(user)) {
                    return 'LABEL_USER_LOCAL';
                }
                return this.savedOnlineUsers.includes(user) ? 'LABEL_USER_CLOUD' : 'LABEL_USER_ONLINE';
            },
            removeStoredUser(user) {
                if (!(this.savedOnlineUsers.includes(user) || this.savedLocalUsers.includes(user))) {
                    let localSettings = localStorageService.getUserSettings(user);
                    loginService.logout();
                    this.updateUserLists();
                    $(document).trigger(constants.EVENT_USER_DELETED, [user, localSettings]);
                    return;
                }
                this.userToLogout = user;
            },
            confirmSwitchUser() {
                let user = this.userToSwitch;
                this.userToSwitch = null;
                this.loginStored(user);
            },
            confirmLogoutUser() {
                let user = this.userToLogout;
                this.userToLogout = null;
                if (this.isLocalUser(user)) {
                    // local users keep their database and settings on this device,
                    // creating a local user with the same name restores them.
                    localStorageService.setLocalUserLoggedOut(user, true);
                    if (loginService.getLoggedInUsername() === user) {
                        loginService.logout();
                    }
                } else {
                    // the data of cloud users remains in the cloud, the local copy is not needed anymore.
                    let localSettings = localStorageService.getUserSettings(user);
                    localStorageService.removeLocalUser(user);
                    if (loginService.getLoggedInUsername() === user) {
                        loginService.logout();
                    }
                    databaseService.deleteDatabase(user);
                    $(document).trigger(constants.EVENT_USER_DELETED, [user, localSettings]);
                }
                this.updateUserLists();
                MainVue.setTooltip(i18nService.t('notificationUserLoggedOut', user), { msgType: 'success', closeOnNavigate: false, timeout: 6000 });
            },
            updateUserLists() {
                this.allUsersList = localStorageService.getSavedUsers(this.activeUser);
                this.savedUsers = localStorageService.getSavedUsers(this.activeUser);
                this.savedOnlineUsers = localStorageService.getSavedOnlineUsers();
                this.savedLocalUsers = localStorageService.getSavedLocalUsers();
            },
            hasValidMajorModelVersion(user) {
                return modelUtil.hasValidMajorModelVersion(user);
            }
        },
        mounted() {
            let currentlyLoggedInUser = loginService.getLoggedInUsername();
            this.activeUser = localStorageService.getAutologinUser() || currentlyLoggedInUser;
            this.savedUsers = localStorageService.getSavedUsers(this.activeUser);
            this.allUsersList = localStorageService.getSavedUsers(this.activeUser);
            this.savedOnlineUsers = localStorageService.getSavedOnlineUsers();
            this.savedLocalUsers = localStorageService.getSavedLocalUsers();
            if (currentlyLoggedInUser && !this.allUsersList.includes(currentlyLoggedInUser)) {
                this.allUsersList.unshift(currentlyLoggedInUser);
            }
            this.user = this.allUsersList && this.allUsersList.length > 0 ? null : localStorageService.getLastActiveUser();
            let visibleButtons = new Set();
            this.cardsObserver = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    entry.isIntersecting ? visibleButtons.add(entry.target) : visibleButtons.delete(entry.target);
                });
                this.showQuickActions = visibleButtons.size === 0;
            });
            this.$refs.cardButtons.forEach((button) => this.cardsObserver.observe(button.$el));
        },
        beforeDestroy() {
            if (this.cardsObserver) {
                this.cardsObserver.disconnect();
            }
        }
    }
</script>

<style scoped>

.account-title {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 12px;
    margin-bottom: 10px;
}

.account-title .ui-title {
    margin: 0;
}

.account-content {
    margin-top: calc(var(--ui-page-space) / 3);
}

    .srow {
        margin-bottom: 0;
    }
    .saved-user-list {
        padding: 0;
        margin-bottom: 0;
    }
    .saved-user {
        padding: 8px 24px;
    }
    .saved-user + .saved-user {
        border-top: 1px solid #e5e5e5;
    }
    .sign-in-field {
        margin-bottom: 16px;
    }
    /* password part folds in/out smoothly instead of jumping */
    .sign-in-collapse {
        display: grid;
        grid-template-rows: 1fr;
        transition: grid-template-rows 0.2s ease, opacity 0.2s ease, visibility 0.2s;
    }
    .sign-in-collapse > div {
        min-height: 0;
        overflow: hidden;
    }
    .sign-in-collapse.collapsed {
        grid-template-rows: 0fr;
        opacity: 0;
        visibility: hidden;
    }
    @media (prefers-reduced-motion: reduce) {
        .sign-in-collapse {
            transition: none;
        }
    }
    /* sticky without taking space, the bar hangs above the bottom edge */
    .quick-actions-anchor {
        position: sticky;
        bottom: 0;
        height: 0;
        z-index: 2;
    }
    .quick-actions {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 16px;
        width: fit-content;
        max-width: 100%;
        margin: 0 auto;
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        align-items: center;
        gap: 8px;
        padding: 12px 16px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
        opacity: 0;
        visibility: hidden;
        transform: translateY(8px);
    }
    /* fade in only, hiding is instant so the bar never lies over a card button */
    .quick-actions.visible {
        opacity: 1;
        visibility: visible;
        transform: none;
        transition: opacity 0.2s ease, transform 0.2s ease;
    }
    .quick-actions > .ui-btn:not(.ui-btn-icon) {
        width: auto;
        white-space: nowrap;
    }
    /* set apart from the actions */
    .quick-actions > .quick-actions-jump {
        margin-left: 16px;
    }
    /* phones: keep all buttons on one line */
    @media (max-width: 549px) {
        .quick-actions {
            gap: 4px;
            padding: 6px;
        }
        .quick-actions > .ui-btn:not(.ui-btn-icon) {
            padding: 0 6px;
        }
        .quick-actions > .ui-btn .ms-2 {
            margin-left: 4px !important;
        }
        .quick-actions > .quick-actions-jump {
            margin-left: 4px;
        }
    }
    @media (prefers-reduced-motion: reduce) {
        .quick-actions.visible {
            transition: none;
        }
    }
    .account-actions {
        /* visible gap below the user list incl. the row gutter: 55px on desktop, 16px (like between the cards) on small screens */
        margin-top: calc(1.35 * var(--ui-page-space) - 6px - var(--bs-gutter-y));
        margin-bottom: 24px;
    }
    .account-actions-container {
        container-type: inline-size;
    }
    .account-actions .ui-btn {
        height: auto;
        min-height: 4.2rem;
        padding-top: 8px;
        padding-bottom: 8px;
        line-height: 1.3;
        white-space: normal;
    }
    @container (min-width: 480px) {
        .account-action-col {
            width: 33.3333%;
        }
    }
    @container (min-width: 480px) and (max-width: 679px) {
        .account-actions {
            --bs-gutter-x: 8px;
        }
        .account-actions .ui-card {
            padding: 16px 12px;
        }
        .account-actions .ui-btn {
            padding-left: 12px;
            padding-right: 12px;
        }
    }
    .saved-user-row {
        display: flex;
        align-items: center;
        gap: 16px;
    }
    .saved-user-name {
        flex: 1 1 auto;
        min-width: 0;
        min-height: 3.6rem;
    }
    .saved-user-actions {
        flex: 0 0 auto;
        gap: 0.8rem;
        width: 8.8rem;
        min-height: 3.6rem;
    }
    .saved-user-incompatible {
        flex: 0 1 50%;
    }
    .saved-users {
        container-type: inline-size;
    }
    .saved-user-actions > .ui-btn.saved-user-switch {
        width: 4.4rem;
        padding: 0;
        white-space: nowrap;
    }
    .saved-user-switch-label {
        display: none;
    }
    @container (min-width: 680px) {
        .saved-user-actions {
            width: 21.4rem;
        }
        .saved-user-actions > .ui-btn.saved-user-switch {
            width: 17rem;
        }
        .saved-user-switch-label {
            display: inline;
        }
    }
    .saved-user-icon {
        margin-right: 0.9rem;
    }
    .saved-user-label {
        min-width: 0;
        gap: 4px 8px;
    }
    .saved-user-type {
        flex: 0 0 8rem;
    }
    @container (max-width: 539px) {
        .saved-user {
            padding: 8px 16px;
        }
        /* type as a second line under the name, buttons on the right of both */
        .saved-user-row {
            display: grid;
            grid-template-columns: minmax(0, 1fr) auto;
            grid-template-areas: "name actions" "type actions";
            gap: 0 12px;
        }
        .saved-user-row > .saved-user-name {
            grid-area: name;
            min-height: 0;
        }
        .saved-user-name .ui-user-icon {
            line-height: 1;
        }
        .saved-user-row > .saved-user-type {
            grid-area: type;
            padding-left: 3.5rem; /* below the username, past the user icon */
            font-size: 1.3rem;
            line-height: 1.4;
        }
        .saved-user-row > .saved-user-actions {
            grid-area: actions;
            width: auto;
        }
        .saved-user-row > .saved-user-incompatible {
            grid-column: 1 / -1;
        }
    }
    .loggedIn .fa-user {
        color: black;
    }
    .fa-user {
        color: gray;
    }
</style>