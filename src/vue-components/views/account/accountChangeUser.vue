<template>
    <div>
        <div class="container-fluid ui-page" @keyup.enter="loginPlain(user, password)">
            <h2 class="ui-title ui-content"><span class="show-mobile">Asterics AAC - </span><span>{{ allUsersList.length > 0 ? $t('availableUsers') : $t('login') }}</span></h2>
            <div class="mt-4 ui-content">
                <div v-show="allUsersList.length > 0">
                    <div class="srow">
                        <div class="twelve columns saved-users" :class="{ 'saved-user-list': groupedUserList }">
                            <div class="srow ui-card saved-user" v-for="username in allUsersList" :key="username">
                                <div class="saved-user-row d-flex align-items-center" :class="username === activeUser ? 'loggedIn' : ''">
                                    <div class="saved-user-name d-flex align-items-center">
                                    <span style="margin-right: 0.6em">
                                        <span class="saved-user-icon" v-if="savedLocalUsers.includes(username)" :title="'LABEL_USER_LOCAL' | translate">
                                            <i class="fas fa-user"></i>
                                        </span>
                                        <span class="saved-user-icon" v-if="savedOnlineUsers.includes(username)" :title="'LABEL_USER_CLOUD' | translate">
                                            <i class="fas fa-user"></i>
                                        </span>
                                        <span class="saved-user-icon" v-if="!savedOnlineUsers.includes(username) && !savedLocalUsers.includes(username)" :title="'LABEL_USER_ONLINE' | translate">
                                            <i class="fas fa-user"></i>
                                        </span>
                                    </span>
                                        <span class="saved-user-label d-flex flex-wrap align-items-center">
                                            <span class="ui-card-title saved-user-username">{{username}}</span>
                                            <ui-tag variant="success" v-show="username === activeUser">{{ $t('active') }}</ui-tag>
                                        </span>
                                    </div>
                                    <span class="saved-user-type">
                                        <i class="me-1" :class="savedLocalUsers.includes(username) ? 'fas fa-desktop' : 'fas fa-cloud saved-user-cloud'" aria-hidden="true"></i>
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
                                        variant="danger"
                                        small
                                        icon-only
                                        @click="removeStoredUser(username)"
                                        :title="savedLocalUsers.includes(username) ? $t('delete') : $t('logout')"
                                        :aria-label="(savedLocalUsers.includes(username) ? $t('delete') : $t('logout')) + ': ' + username"
                                    >
                                        <i :class="savedLocalUsers.includes(username) ? 'fas fa-trash-alt' : 'fas fa-unlink'" aria-hidden="true"></i>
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
                <div v-show="allUsersList.length == 0">
                    <form class="ui-form" autocomplete="on" onsubmit="event.preventDefault()">
                        <div class="srow">
                            <label for="inputUser2" class="two columns ui-label"><span class="desktop-right">{{ $t('username') }}</span></label>
                            <ui-input type="text" name="username" v-model="user" id="inputUser2" class="four columns" autocomplete="username"/>
                        </div>
                        <div class="srow">
                            <label for="inputPassword2" class="two columns ui-label"><span class="desktop-right">{{ $t('password') }}</span></label>
                            <ui-input type="password" v-model="password" id="inputPassword2" class="four columns" autocomplete="current-password"/>
                        </div>
                        <div class="srow">
                            <div class="four columns offset-by-two">
                                <div class="d-flex align-items-center ui-checkbox">
                                    <input type="checkbox" checked v-model="remember" id="inputRemember2"/>
                                    <label for="inputRemember2"><span>{{ $t('rememberThisUserAndMakeItAvailableForOfflineUse') }}</span></label>
                                </div>
                                <p class="ui-tip mb-0">
                                    <i class="fas fa-info-circle me-1"></i>{{ $t('doNotCheckForAOnetimeLoginOnForeign') }}
                                </p>
                            </div>
                        </div>
                    </form>
                    <div class="srow">
                        <div class="four columns offset-by-two">
                            <ui-button small @click="loginPlain(user, password)" :disabled="!user || !password">{{ $t('login') }}</ui-button>
                        </div>
                    </div>
                    <div class="srow">
                        <div class="four columns offset-by-two">
                            <p v-show="loginSuccess === undefined" class="ui-text">
                                <span>{{ $t('loggingIn') }}</span> <i class="fas fa-spinner fa-spin"/>
                            </p>
                            <p v-show="loginSuccess === false" class="ui-error">
                                <i class="fas fa-times me-1"/>
                                <span>{{loginErrorCode | translate}}</span>
                            </p>
                            <p v-show="loginSuccess === true" class="ui-text">
                                <span>{{ $t('loginSuccessful') }}</span> <i style="color: green" class="fas fa-check"/>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <ui-modal
            v-if="userToRemove"
            :title="isLocalUser(userToRemove) ? $t('modalTitleDeleteUser') : $t('modalTitleLogoutUser')"
            :icon="isLocalUser(userToRemove) ? 'fas fa-trash-alt' : 'fas fa-sign-out-alt'"
            @close="userToRemove = null"
        >
            <p>{{ removeUserText }}</p>
            <template #footer>
                <ui-button variant="secondary" @click="userToRemove = null">{{ $t('cancel') }}</ui-button>
                <ui-button @click="confirmRemoveStoredUser">
                    <i :class="isLocalUser(userToRemove) ? 'fas fa-trash-alt' : 'fas fa-sign-out-alt'" class="me-2"></i>{{ isLocalUser(userToRemove) ? $t('delete') : $t('logout') }}
                </ui-button>
            </template>
        </ui-modal>
        <ui-modal v-if="userToSwitch" :title="$t('changeUser')" @close="userToSwitch = null">
            <p>{{ $t('confirmSwitchUser') }}</p>
            <div class="switch-user-preview d-flex align-items-center">
                <span class="saved-user-icon"><i class="fas fa-user"></i></span>
                <span class="ui-card-title ms-2">{{ userToSwitch }}</span>
                <span class="saved-user-type ms-3">
                    <i class="me-1" :class="isLocalUser(userToSwitch) ? 'fas fa-desktop' : 'fas fa-cloud saved-user-cloud'" aria-hidden="true"></i>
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

    // false = previous look with one card per user
    const GROUPED_USER_LIST = true;

    export default {
        components: { UiModal, UiButton, UiInput, UiTag, UiCard },
        props: [],
        data() {
            return {
                groupedUserList: GROUPED_USER_LIST,
                showSignInModal: false,
                // used for the cards and the compact bar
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
                userToRemove: null,
                userToSwitch: null
            }
        },
        computed: {
            removeUserText() {
                if (!this.userToRemove) {
                    return '';
                }
                let key = this.isLocalUser(this.userToRemove) ? 'CONFIRM_REMOVE_USER_LOCAL' : 'CONFIRM_REMOVE_USER';
                return i18nService.t(key, this.userToRemove);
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
                // handled by accountView: switches to the create tab without a new url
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
            removeStoredUser(user) {
                if (!(this.savedOnlineUsers.includes(user) || this.savedLocalUsers.includes(user))) {
                    let localSettings = localStorageService.getUserSettings(user);
                    loginService.logout();
                    this.updateUserLists();
                    $(document).trigger(constants.EVENT_USER_DELETED, [user, localSettings]);
                    return;
                }
                this.userToRemove = user;
            },
            confirmSwitchUser() {
                let user = this.userToSwitch;
                this.userToSwitch = null;
                this.loginStored(user);
            },
            confirmRemoveStoredUser() {
                let user = this.userToRemove;
                this.userToRemove = null;
                let wasLocalUser = this.isLocalUser(user);
                let localSettings = localStorageService.getUserSettings(user);
                localStorageService.removeLocalUser(user);
                if (loginService.getLoggedInUsername() === user) {
                    loginService.logout();
                }
                databaseService.deleteDatabase(user);
                this.updateUserLists();
                $(document).trigger(constants.EVENT_USER_DELETED, [user, localSettings]);
                MainVue.setTooltip(i18nService.t(wasLocalUser ? 'notificationUserDeleted' : 'notificationUserLoggedOut', user), { msgType: 'success', closeOnNavigate: false, timeout: 6000 });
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
            if (this.user) {
                document.getElementById('inputPassword2').focus();
            }
            // bar only while no card button is on screen, so it never covers one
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
    .srow {
        margin-bottom: 1.0em;
    }
    .saved-user {
        padding: 12px 24px;
        margin-bottom: 8px;
    }
    .saved-user-list {
        margin-bottom: 8px;
        border: 1px solid #d0d0d0;
        border-radius: 6px;
        background-color: white;
    }
    .saved-user-list > .saved-user {
        padding: 8px 24px;
        margin-bottom: 0;
        border: 0;
        border-radius: 0;
        background-color: transparent;
    }
    .saved-user-list > .saved-user + .saved-user {
        border-top: 1px solid #e5e5e5;
    }
    .switch-user-preview {
        flex-wrap: wrap;
        padding: 12px 16px;
        border: 1px solid #d0d0d0;
        border-radius: 6px;
    }
    .switch-user-preview .ui-card-title {
        white-space: nowrap;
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
        /* only as wide as the buttons, centered */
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
        margin-top: 16px;
        margin-bottom: 24px;
    }
    .account-actions-container {
        container-type: inline-size;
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
            height: auto;
            min-height: 42px;
            padding: 8px 12px;
            line-height: 1.3;
            white-space: normal;
        }
    }
    .saved-user-row {
        gap: 16px;
    }
    .saved-user-name {
        flex: 1 1 auto;
        min-width: 0;
        min-height: 36px;
    }
    .saved-user-icon {
        display: inline-block;
        width: 26px;
        font-size: 24px;
        text-align: center;
    }
    .columns > .ui-btn:not(.ui-btn-icon) {
        width: 75%;
    }
    .saved-user-actions {
        flex: 0 0 auto;
        gap: 8px;
        width: 88px;
        min-height: 36px;
    }
    .saved-user-incompatible {
        flex: 0 1 50%;
    }
    .saved-users {
        container-type: inline-size;
    }
    .saved-user-actions > .ui-btn.saved-user-switch {
        width: 44px;
        padding: 0;
        white-space: nowrap;
    }
    .saved-user-switch-label {
        display: none;
    }
    @container (min-width: 680px) {
        .saved-user-actions {
            width: 214px;
        }
        .saved-user-actions > .ui-btn.saved-user-switch {
            width: 170px;
        }
        .saved-user-switch-label {
            display: inline;
        }
    }
    .saved-user-label {
        min-width: 0;
        gap: 4px 8px;
    }
    .saved-user-username {
        min-width: 0;
        overflow-wrap: anywhere;
    }
    .saved-user-type {
        flex: 0 0 80px;
        color: #555;
        font-size: 14px;
        white-space: nowrap;
    }
    @container (max-width: 539px) {
        .saved-user-list > .saved-user {
            padding: 8px 16px;
        }
        .saved-user-row {
            flex-wrap: wrap;
            row-gap: 4px;
        }
        .saved-user-name,
        .saved-user-incompatible {
            flex-basis: 100%;
        }
        .saved-user-type {
            flex-basis: auto;
        }
        .saved-user-actions {
            width: auto;
            margin-left: auto;
        }
    }
    .saved-user-cloud {
        color: #337ab7;
    }
    .ui-label.columns {
        line-height: 42px;
        margin-bottom: 0;
    }
    .loggedIn .fa-user {
        color: black;
    }
    .fa-user {
        color: gray;
    }
    .fa-info-circle {
        color: blue;
        margin-left: 3px;
    }
</style>