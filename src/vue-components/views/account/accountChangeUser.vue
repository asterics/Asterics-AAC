<template>
    <div>
        <div class="container-fluid ui-page" @keyup.enter="loginPlain(user, password)">
            <h2 class="ui-title"><span class="show-mobile">Asterics AAC - </span><span>{{ $t('login') }}</span></h2>
            <div class="mt-4">
                <div v-show="allUsersList.length > 0">
                    <div class="srow">
                        <div class="eleven columns">
                            <div class="srow ui-card saved-user" v-for="username in allUsersList">
                                <div :class="username === activeUser ? 'loggedIn' : ''">
                                    <div class="four columns saved-user-name d-flex align-items-center">
                                    <span style="margin-right: 0.6em">
                                        <span class="fa-stack" v-if="savedLocalUsers.includes(username)" :title="'LABEL_USER_LOCAL' | translate">
                                            <i class="fas fa-user fa-2x" ></i>
                                        </span>
                                        <span class="fa-stack" v-if="savedOnlineUsers.includes(username)" :title="'LABEL_USER_CLOUD' | translate">
                                            <i class="fas fa-user fa-stack-2x"></i>
                                            <i class="fas fa-cloud fa-1x" style="position: absolute; top: 20px; left: 20px; color: dodgerblue"></i>
                                        </span>
                                        <span class="fa-stack" v-if="!savedOnlineUsers.includes(username) && !savedLocalUsers.includes(username)" :title="'LABEL_USER_ONLINE' | translate">
                                            <i class="fas fa-user fa-stack-2x"></i>
                                            <i class="fas fa-globe fa-1x" style="position: absolute; top: 20px; left: 20px; color: dodgerblue"></i>
                                        </span>
                                    </span>
                                        <span class="ui-card-title">{{username}}</span>
                                        <span class="ui-hint saved-user-active ms-2" v-show="username === activeUser">{{ $t('activeBracket') }}</span>
                                    </div>
                                    <div class="eight columns d-flex align-items-center justify-content-end saved-user-actions" v-show="hasValidMajorModelVersion(username)">
                                    <button class="ui-btn ui-btn-primary ui-btn-sm" @click="loginStored(username)">
                                        <span>{{ $t('changeUser') }}</span>
                                        <i class="fas fa-sign-in-alt ms-2" v-show="loginTryUser !== username"></i>
                                        <i class="fas fa-spinner fa-spin ms-2" v-show="loginSuccess == undefined && loginTryUser === username"></i>
                                        <i class="fas fa-times ms-2" v-show="loginSuccess == false && loginTryUser === username"/>
                                        <i class="fas fa-check ms-2" v-show="loginSuccess == true && loginTryUser === username"/>
                                    </button>
                                    <button
                                        class="ui-btn ui-btn-secondary ui-btn-sm ui-btn-icon"
                                        @click="removeStoredUser(username)"
                                        :title="savedLocalUsers.includes(username) ? $t('delete') : $t('logout')"
                                        :aria-label="(savedLocalUsers.includes(username) ? $t('delete') : $t('logout')) + ': ' + username"
                                    >
                                        <i :class="savedLocalUsers.includes(username) ? 'fas fa-trash-alt' : 'fas fa-sign-out-alt'" aria-hidden="true"></i>
                                    </button>
                                    </div>
                                    <div class="eight columns ui-text" v-show="!hasValidMajorModelVersion(username)">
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
                    <div class="srow">
                        <form autocomplete="on" class="eleven columns ui-card ui-form saved-user" onsubmit="event.preventDefault()">
                            <div class="srow">
                                <strong class="ui-card-title">{{ $t('loginWithOtherUser') }}</strong>
                            </div>
                            <div class="srow">
                                <label for="inputUser" class="two columns ui-label"><span>{{ $t('username') }}</span></label>
                                <input type="text" name="username" v-model="user" id="inputUser" class="four columns ui-input" autocomplete="username"/>
                                <div class="four columns" v-if="savedUsers.includes(user) && hasValidMajorModelVersion(user)">
                                    <button type="button" class="ui-btn ui-btn-primary ui-btn-sm" @click="loginStored(user)">
                                        <span>{{ $t('changeUser') }}</span> <i class="fas fa-sign-in-alt ms-2"></i>
                                    </button>
                                </div>
                            </div>
                            <div class="srow" v-show="!savedUsers.includes(user)">
                                <label for="inputPassword" class="two columns ui-label"><span>{{ $t('password') }}</span></label>
                                <input type="password" v-model="password" id="inputPassword" class="four columns ui-input" autocomplete="current-password"/>
                            </div>
                            <div class="srow" v-show="!savedUsers.includes(user)">
                                <div class="four columns offset-by-two d-flex align-items-center ui-checkbox">
                                    <input type="checkbox" checked v-model="remember" id="inputRemember"/>
                                    <label for="inputRemember"><span>{{ $t('rememberThisUserAndMakeItAvailableForOfflineUse') }}</span></label>
                                </div>
                                <div class="five columns offset-by-one">
                                <button type="button" @click="loginPlain(user, password)" :disabled="!user || !password" class="ui-btn ui-btn-primary ui-btn-sm">
                                    <span>{{ $t('login') }}</span>
                                    <span>
                                        <i class="fas fa-spinner fa-spin ms-2" v-show="loginSuccess === undefined && loginTryUser === user"/>
                                        <i class="fas fa-times ms-2" v-show="loginSuccess == false && loginTryUser === user"/>
                                        <i class="fas fa-check ms-2" v-show="loginSuccess == true && loginTryUser === user"/>
                                    </span>
                                </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
                <div v-show="allUsersList.length == 0">
                    <form class="ui-form" autocomplete="on" onsubmit="event.preventDefault()">
                        <div class="srow">
                            <label for="inputUser2" class="two columns ui-label"><span class="desktop-right">{{ $t('username') }}</span></label>
                            <input type="text" name="username" v-model="user" id="inputUser2" class="four columns ui-input" autocomplete="username"/>
                        </div>
                        <div class="srow">
                            <label for="inputPassword2" class="two columns ui-label"><span class="desktop-right">{{ $t('password') }}</span></label>
                            <input type="password" v-model="password" id="inputPassword2" class="four columns ui-input" autocomplete="current-password"/>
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
                            <button @click="loginPlain(user, password)" :disabled="!user || !password" class="ui-btn ui-btn-primary ui-btn-sm">{{ $t('login') }}</button>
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
                <div class="srow">
                    <div class="twelve columns ui-text">
                        <span v-show="allUsersList.length === 0">{{ $t('noAccount') }}</span>
                        <span v-show="allUsersList.length > 0">{{ $t('addNewAccount') }}</span>
                        <a class="ui-link" href="#account/online">{{ $t('registernow') }}</a>
                        <div v-show="allUsersList.length === 0">
                            <span>{{ $t('astericsGridIsFreeAndAllYouNeedToRegister') }}</span>
                        </div>
                    </div>
                </div>
                <div class="srow">
                    <div class="twelve columns ui-text">
                        <span>{{ $t('wantToCreateAnOfflineonlyUser') }}</span>
                        <a class="ui-link" href="#account/offline">{{ $t('addOfflineUser') }}</a>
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
                <button type="button" class="ui-btn ui-btn-secondary" @click="userToRemove = null">{{ $t('cancel') }}</button>
                <button type="button" class="ui-btn ui-btn-primary" @click="confirmRemoveStoredUser">
                    <i :class="isLocalUser(userToRemove) ? 'fas fa-trash-alt' : 'fas fa-sign-out-alt'" class="me-2"></i>{{ isLocalUser(userToRemove) ? $t('delete') : $t('logout') }}
                </button>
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
    import { MainVue } from '../../../js/vue/mainVue';

    export default {
        components: { UiModal },
        props: [],
        data() {
            return {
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
                userToRemove: null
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
        methods: {
            toMain() {
                Router.toMain();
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
                    Router.toManageGrids();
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
                loginService.loginStoredUser(user).then(() => {
                    thiz.loginSuccess = true;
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
        }
    }
</script>

<style scoped>
    .srow {
        margin-bottom: 1.0em;
    }
    .saved-user {
        padding: 1.0em;
        margin-bottom: 8px;
    }
    .saved-user-name {
        margin-bottom: 0.5em;
        min-height: 36px;
    }
    .saved-user-active {
        margin-bottom: 0;
    }
    .columns > .ui-btn:not(.ui-btn-icon) {
        width: 75%;
    }
    .saved-user-actions {
        gap: 8px;
        min-height: 36px;
    }
    .saved-user-actions > .ui-btn:not(.ui-btn-icon) {
        width: 35%;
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