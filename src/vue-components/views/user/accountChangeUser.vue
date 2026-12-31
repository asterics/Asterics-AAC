<template>
    <div>
        <div class="container-fluid ui-page">
            <div class="ui-content account-title">
                <h2 class="ui-title"><span class="show-mobile">Asterics AAC - </span><span>{{ allUsersList.length > 0 ? $t('availableUsers') : $t('login') }}</span></h2>
                <ui-tag v-if="allUsersList.length > 0 && !hasActiveUser" variant="danger" icon="fas fa-user-slash" role="status">{{ $t('youAreNotLoggedIn') }}</ui-tag>
                <ui-button class="add-user-btn" @click="showAddUserModal = true">
                    <i class="fas fa-plus me-2" aria-hidden="true"></i>{{ $t('addUser') }}
                </ui-button>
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
                                        @click="settingsUser = username"
                                        :title="$t('TAB_USER_SETTINGS')"
                                        :aria-label="$t('TAB_USER_SETTINGS') + ': ' + username"
                                    >
                                        <i class="fas fa-cog" aria-hidden="true"></i>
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
                <button type="button" class="recover-users-btn" @click="openRecoverModal">
                    <i class="fas fa-undo me-2" aria-hidden="true"></i>{{ $t('recoverLocalUsers') }}
                </button>
            </div>
        </div>
        <ui-modal v-if="showAddUserModal" :title="$t('addUser')" icon="fas fa-user-plus" @close="showAddUserModal = false">
            <div class="add-user-options">
                <ui-button variant="secondary" class="add-user-option-btn" @click="openSignIn">
                    <i class="fas fa-sign-in-alt me-2" aria-hidden="true"></i>
                    <span class="add-user-option-label">{{ $t('connectUser') }}</span>
                    <i class="fas fa-chevron-right add-user-option-arrow" aria-hidden="true"></i>
                </ui-button>
                <ui-separator />
                <ui-button variant="secondary" class="add-user-option-btn" @click="openCreateLocal">
                    <i class="fas fa-desktop me-2" aria-hidden="true"></i>
                    <span class="add-user-option-label">{{ $t('createLocalUser') }}</span>
                    <i class="fas fa-chevron-right add-user-option-arrow" aria-hidden="true"></i>
                </ui-button>
                <ui-button variant="secondary" class="add-user-option-btn" @click="openCreateCloud">
                    <i class="fas fa-cloud me-2" aria-hidden="true"></i>
                    <span class="add-user-option-label">{{ $t('createOnlineUser') }}</span>
                    <i class="fas fa-chevron-right add-user-option-arrow" aria-hidden="true"></i>
                </ui-button>
            </div>
        </ui-modal>
        <ui-modal v-if="showCreateLocalModal" :title="$t('createLocalUser')" icon="fas fa-desktop" @close="showCreateLocalModal = false; showAddUserModal = true">
            <form class="ui-form" autocomplete="off" @submit.prevent="addOfflineUser">
                <label for="createLocalUsername" class="ui-label">{{ $t('accountUsername') }}</label>
                <ui-input
                    id="createLocalUsername"
                    type="text"
                    name="username"
                    autocapitalize="none"
                    maxlength="16"
                    v-model.trim="createUsername"
                    :class="{ invalid: showCreateUsernameError }"
                    :placeholder="$t('enterUsernamePlaceholder')"
                    @input="validateCreateUsername(USER_TYPES.OFFLINE)"
                    v-focus=""
                />
                <p v-if="showCreateUsernameError" class="ui-error">
                    <i class="fas fa-times me-1"></i>{{ createUsernameError | translate }}
                </p>
                <p class="ui-text">{{ $t('usernameIdentifiesAccount') }}</p>
            </form>
            <template #footer>
                <ui-button variant="secondary" @click="showCreateLocalModal = false">{{ $t('cancel') }}</ui-button>
                <ui-button @click="addOfflineUser" :disabled="createLoading">
                    {{ $t('createUser') }}<i v-if="createLoading" class="fas fa-spinner fa-spin ms-2"></i>
                </ui-button>
            </template>
        </ui-modal>
        <ui-modal v-if="showCreateCloudModal" class="modal-wide" :title="$t('createOnlineUser')" icon="fas fa-cloud" @close="showCreateCloudModal = false; showAddUserModal = true">
            <form class="ui-form" autocomplete="off" @submit.prevent="registerOnlineUser">
                <div class="ui-info-box">
                    <i class="fas fa-exclamation-triangle ui-info-icon" aria-hidden="true"></i>
                    <div>
                        <p class="ui-info-title">{{ $t('importantPasswordNotice') }}</p>
                        <p class="ui-info-text">
                            {{ $t('passwordCannotBeChangedOrRecovered') }}<br />
                            {{ $t('usersDeletedAfterInactivity') }}
                        </p>
                    </div>
                </div>
                <label for="createCloudUsername" class="ui-label">{{ $t('accountUsername') }}</label>
                <ui-input
                    id="createCloudUsername"
                    type="text"
                    name="username"
                    autocapitalize="none"
                    maxlength="16"
                    v-model.trim="createUsername"
                    :class="{ invalid: showCreateUsernameError }"
                    :placeholder="$t('enterUsernamePlaceholder')"
                    @input="validateCreateUsername(USER_TYPES.ONLINE)"
                    v-focus=""
                />
                <p v-if="showCreateUsernameError" class="ui-error">
                    <i class="fas fa-times me-1"></i>{{ createUsernameError | translate }}
                </p>
                <ui-separator class="mt-3 mb-3" />
                <div class="row ui-gutter-16">
                    <div class="col-12 col-md-6">
                        <label for="createCloudPassword" class="ui-label">{{ $t('password') }}</label>
                        <div class="ui-input-group">
                            <ui-input
                                id="createCloudPassword"
                                :type="createShowPassword ? 'text' : 'password'"
                                :class="{ invalid: showCreatePasswordEmptyError }"
                                autocomplete="new-password"
                                v-model="createPassword"
                                :placeholder="$t('enterPasswordPlaceholder')"
                            />
                            <button
                                type="button"
                                class="ui-input-icon-btn"
                                :aria-label="createShowPassword ? $t('hidePassword') : $t('showPassword')"
                                @click="createShowPassword = !createShowPassword"
                            >
                                <i :class="createShowPassword ? 'far fa-eye-slash' : 'far fa-eye'"></i>
                            </button>
                        </div>
                    </div>
                    <div class="col-12 col-md-6">
                        <label for="createCloudPasswordRepeat" class="ui-label">{{ $t('confirmPassword') }}</label>
                        <div class="ui-input-group">
                            <ui-input
                                id="createCloudPasswordRepeat"
                                :type="createShowPasswordRepeat ? 'text' : 'password'"
                                :class="{ invalid: showCreatePasswordMismatchError }"
                                autocomplete="new-password"
                                v-model="createPasswordRepeat"
                                :placeholder="$t('repeatPasswordPlaceholder')"
                            />
                            <button
                                type="button"
                                class="ui-input-icon-btn"
                                :aria-label="createShowPasswordRepeat ? $t('hidePassword') : $t('showPassword')"
                                @click="createShowPasswordRepeat = !createShowPasswordRepeat"
                            >
                                <i :class="createShowPasswordRepeat ? 'far fa-eye-slash' : 'far fa-eye'"></i>
                            </button>
                        </div>
                    </div>
                </div>
                <p v-if="showCreatePasswordEmptyError" class="ui-error mt-2">
                    <i class="fas fa-times me-1"></i>{{ $t('pleaseEnterAPassword') }}
                </p>
                <p v-if="showCreatePasswordMismatchError" class="ui-error mt-2">
                    <i class="fas fa-times me-1"></i>{{ $t('passwordsDoNotMatch') }}
                </p>
                <p class="ui-tip">{{ $t('passwordTip') }}</p>
                <div class="ui-info-box">
                    <i class="fas fa-shield-alt ui-info-icon ui-info-icon-success" aria-hidden="true"></i>
                    <div>
                        <p class="ui-info-title">{{ $t('privacyAndSecurity') }}</p>
                        <p class="ui-info-text">{{ $t('usernameStoredUnencrypted') }}</p>
                        <a :href="privacyUrl" class="ui-link">{{ $t('moreAboutPrivacy') }}</a>
                    </div>
                </div>
                <ui-checkbox v-model="createPrivacyConsent">
                    <i18n path="iAcceptPrivacyPolicy" tag="span">
                        <template v-slot:link>
                            <a href="app/privacy_en.html?back=account" class="ui-link">{{ $t('privacyPolicy') }}</a>
                        </template>
                        <template v-slot:linkDe>
                            <a href="app/privacy_de.html?back=account" class="ui-link">{{ $t('privacyPolicy') }}</a>
                        </template>
                    </i18n>
                </ui-checkbox>
                <p v-if="createPasswordSubmitted && !createPrivacyConsent" class="ui-error">
                    <i class="fas fa-times me-1"></i>{{ $t('pleaseAcceptPrivacyPolicy') }}
                </p>
                <div v-if="createRegisterFailed" class="ui-error">
                    <i class="fas fa-times me-1"></i>{{ $t('registeringFailed') }}
                    <ul class="ui-error-list" v-if="createRegisterErrors.length">
                        <li v-for="error in createRegisterErrors" :key="error">{{ error }}</li>
                    </ul>
                </div>
            </form>
            <template #footer>
                <ui-button variant="secondary" @click="showCreateCloudModal = false">{{ $t('cancel') }}</ui-button>
                <ui-button @click="registerOnlineUser" :disabled="createLoading">
                    {{ $t('createOnlineUser') }}<i v-if="createLoading" class="fas fa-spinner fa-spin ms-2"></i>
                </ui-button>
            </template>
        </ui-modal>
        <ui-modal v-if="showRecoverModal" :title="$t('recoverLocalUsers')" icon="fas fa-undo" @close="showRecoverModal = false">
            <template v-if="loggedOutLocalUsers.length > 0">
                <p class="ui-text" style="margin-bottom: 8px">{{ $t('recoverLocalUsersDescription') }}</p>
                <div class="recover-user-list">
                    <div class="recover-user-row" v-for="username in loggedOutLocalUsers" :key="username">
                        <ui-checkbox :val="username" v-model="selectedRecoverUsers">
                            <span class="ui-user-icon"><i class="fas fa-user" aria-hidden="true"></i></span>
                            <span class="ui-card-title ui-user-name">{{ username }}</span>
                        </ui-checkbox>
                    </div>
                </div>
            </template>
            <p v-else class="ui-text">{{ $t('noLoggedOutLocalUsers') }}</p>
            <template v-if="loggedOutLocalUsers.length > 0" #footer>
                <ui-button variant="secondary" @click="showRecoverModal = false">{{ $t('cancel') }}</ui-button>
                <ui-button :disabled="selectedRecoverUsers.length === 0" @click="recoverSelectedUsers">
                    <i class="fas fa-undo me-2" aria-hidden="true"></i>{{ $t('recoverSelected') }}
                </ui-button>
            </template>
        </ui-modal>
        <ui-modal v-if="settingsUser" class="modal-wide" :title="$t('TAB_USER_SETTINGS')" icon="fas fa-cog" @close="settingsUser = null">
            <account-user-settings :for-username="settingsUser" @user-deleted="onSettingsUserDeleted" />
        </ui-modal>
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
            <p style="margin-bottom: 8px">{{ $t('confirmSwitchUser') }}</p>
            <div class="switch-user-row">
                <span class="ui-user-icon"><i class="fas fa-user" aria-hidden="true"></i></span>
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
        <ui-modal v-if="showSignInModal" :title="$t('loginWithOtherUser')" @close="showSignInModal = false; showAddUserModal = true">
            <form class="ui-form" autocomplete="on" @submit.prevent @keydown.enter.prevent="loginPlain(user, password)">
                <label for="modalInputUser" class="ui-label">{{ $t('username') }}</label>
                <ui-input id="modalInputUser" type="text" name="username" class="sign-in-field" autocomplete="username" v-model="user"/>
                <ui-hint v-if="isRecoverableUser">
                    {{ $t('userExistsAsLoggedOut') }}
                    <button type="button" @click="showSignInModal = false; openRecoverModal()">{{ $t('recoverLocalUsers') }}</button>
                </ui-hint>
                <div v-else class="sign-in-collapse" :class="{ collapsed: savedUsers.includes(user) }">
                    <div>
                        <label for="modalInputPassword" class="ui-label">{{ $t('password') }}</label>
                        <ui-input id="modalInputPassword" type="password" class="sign-in-field" autocomplete="current-password" v-model="password"/>
                        <ui-checkbox v-model="remember">{{ $t('rememberThisUserAndMakeItAvailableForOfflineUse') }}</ui-checkbox>
                    </div>
                </div>
                <p v-show="!isRecoverableUser && loginSuccess === false && loginTryUser === user" class="ui-error">
                    <i class="fas fa-times me-1"></i>{{ loginErrorCode | translate }}
                </p>
            </form>
            <template #footer>
                <ui-button variant="secondary" @click="showSignInModal = false">{{ $t('cancel') }}</ui-button>
                <ui-button :disabled="isRecoverableUser || !user || (!savedUsers.includes(user) && !password)" @click="loginPlain(user, password)">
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
    import { util } from '../../../js/util/util.js';
    import UiModal from '../../components/ui-modal.vue';
    import UiButton from '../../components/ui-button.vue';
    import UiInput from '../../components/ui-input.vue';
    import UiTag from '../../components/ui-tag.vue';
    import UiSeparator from '../../components/ui-separator.vue';
    import UiHint from '../../components/ui-hint.vue';
    import UiCheckbox from '../../components/ui-checkbox.vue';
    import AccountUserSettings from './accountUserSettings.vue';
    import { MainVue } from '../../../js/vue/mainVue';

    export default {
        components: { UiModal, UiButton, UiInput, UiTag, UiSeparator, UiHint, UiCheckbox, AccountUserSettings },
        props: [],
        data() {
            return {
                USER_TYPES: constants.USER_TYPES,
                showSignInModal: false,
                showAddUserModal: false,
                showRecoverModal: false,
                selectedRecoverUsers: [],
                showCreateLocalModal: false,
                showCreateCloudModal: false,
                settingsUser: null,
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
                userToSwitch: null,
                loggedOutLocalUsers: [],
                createUsername: '',
                createUsernameError: null,
                createUsernameSubmitted: false,
                createLoading: false,
                createPassword: '',
                createPasswordRepeat: '',
                createShowPassword: false,
                createShowPasswordRepeat: false,
                createPrivacyConsent: false,
                createPasswordSubmitted: false,
                createRegisterFailed: false,
                createRegisterErrors: [],
                createCreationTime: null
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
            },
            showCreateUsernameError() {
                return !!this.createUsernameError && (!!this.createUsername || this.createUsernameSubmitted);
            },
            showCreatePasswordEmptyError() {
                return this.createPasswordSubmitted && !this.createPassword;
            },
            showCreatePasswordMismatchError() {
                return !!this.createPassword && (!!this.createPasswordRepeat || this.createPasswordSubmitted) && this.createPassword !== this.createPasswordRepeat;
            },
            privacyUrl() {
                let lang = i18nService.getBaseLang(i18nService.getAppLang());
                return lang === 'de' ? 'app/privacy_de.html?back=account' : 'app/privacy_en.html?back=account';
            },
            isRecoverableUser() {
                return !!this.user && this.loggedOutLocalUsers.includes(this.user);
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
            openSignIn() {
                this.showAddUserModal = false;
                this.showSignInModal = true;
            },
            resetCreateForm() {
                this.createUsername = '';
                this.createUsernameError = null;
                this.createUsernameSubmitted = false;
                this.createLoading = false;
                this.createPassword = '';
                this.createPasswordRepeat = '';
                this.createShowPassword = false;
                this.createShowPasswordRepeat = false;
                this.createPrivacyConsent = false;
                this.createPasswordSubmitted = false;
                this.createRegisterFailed = false;
                this.createRegisterErrors = [];
                this.createCreationTime = new Date().getTime();
            },
            openCreateLocal() {
                this.showAddUserModal = false;
                this.resetCreateForm();
                this.showCreateLocalModal = true;
            },
            openCreateCloud() {
                this.showAddUserModal = false;
                this.resetCreateForm();
                this.showCreateCloudModal = true;
            },
            validateCreateUsername(type) {
                if (!constants.USERNAME_REGEX.test(this.createUsername)) {
                    this.createUsernameError = constants.VALIDATION_ERROR_REGEX;
                    return;
                }
                if (type === constants.USER_TYPES.OFFLINE) {
                    let existing = localStorageService.getSavedUsers().includes(this.createUsername) || loginService.getLoggedInUsername() === this.createUsername;
                    this.createUsernameError = existing ? constants.VALIDATION_ERROR_EXISTING : null;
                } else {
                    this.createUsernameError = undefined;
                    util.debounce(() => this.checkCreateOnlineUsername(), 300, 'CREATE_CHECK_USERNAME');
                }
            },
            checkCreateOnlineUsername() {
                let username = this.createUsername;
                return loginService.validateUsername(username).then((code) => {
                    if (username === this.createUsername) {
                        this.createUsernameError = code === constants.VALIDATION_VALID ? null : code;
                    }
                    return code;
                });
            },
            addOfflineUser() {
                if (this.createLoading) return;
                this.createUsernameSubmitted = true;
                this.validateCreateUsername(constants.USER_TYPES.OFFLINE);
                if (!this.createUsername || this.createUsernameError) return;
                this.createLoading = true;
                loginService.registerOffline(this.createUsername, this.createUsername).then(() => {
                    MainVue.setTooltip(i18nService.t('notificationOfflineUserCreated', this.createUsername), { msgType: 'success', closeOnNavigate: false, timeout: 6000 });
                    this.showCreateLocalModal = false;
                    this.activeUser = this.createUsername;
                    this.updateUserLists();
                    if (!this.allUsersList.includes(this.createUsername)) {
                        this.allUsersList.unshift(this.createUsername);
                    }
                }).catch(() => {
                    this.createLoading = false;
                });
            },
            registerOnlineUser() {
                if (this.createLoading) return;
                this.createUsernameSubmitted = true;
                this.createPasswordSubmitted = true;
                this.createRegisterFailed = false;
                this.createRegisterErrors = [];
                if (!this.createUsername || this.createUsernameError) return;
                if (!this.createPassword || this.createPassword !== this.createPasswordRepeat || !this.createPrivacyConsent) return;
                let timediff = new Date().getTime() - this.createCreationTime;
                let SPAM_TIME = 10000;
                if (timediff < SPAM_TIME) {
                    this.createRegisterErrors = ['you were too fast (spambot protection) - please try again in ' + (SPAM_TIME - timediff) + 'ms.'];
                    this.createRegisterFailed = true;
                    return;
                }
                this.createLoading = true;
                loginService.register(this.createUsername, this.createPassword).then(() => {
                    MainVue.setTooltip(i18nService.t('notificationOnlineUserCreated', this.createUsername), { msgType: 'success', closeOnNavigate: false, timeout: 6000 });
                    this.showCreateCloudModal = false;
                    this.activeUser = this.createUsername;
                    this.updateUserLists();
                    if (!this.allUsersList.includes(this.createUsername)) {
                        this.allUsersList.unshift(this.createUsername);
                    }
                }).catch((reason) => {
                    this.createLoading = false;
                    this.createRegisterFailed = true;
                    if (reason && reason.validationErrors) {
                        Object.keys(reason.validationErrors).forEach((key) => {
                            this.createRegisterErrors = this.createRegisterErrors.concat(reason.validationErrors[key]);
                        });
                    }
                });
            },
            onSettingsUserDeleted() {
                this.settingsUser = null;
                this.updateUserLists();
            },
            openRecoverModal() {
                this.selectedRecoverUsers = [...this.loggedOutLocalUsers];
                this.showRecoverModal = true;
            },
            recoverSingleUser(username) {
                localStorageService.setLocalUserLoggedOut(username, false);
                this.updateUserLists();
                MainVue.setTooltip(i18nService.t('notificationUserRecovered', username), { msgType: 'success', closeOnNavigate: false, timeout: 6000 });
                if (this.loggedOutLocalUsers.length === 0) {
                    this.showRecoverModal = false;
                }
            },
            recoverSelectedUsers() {
                let users = [...this.selectedRecoverUsers];
                users.forEach((user) => localStorageService.setLocalUserLoggedOut(user, false));
                this.selectedRecoverUsers = [];
                this.updateUserLists();
                if (this.loggedOutLocalUsers.length === 0) {
                    this.showRecoverModal = false;
                }
                let msg = users.length === 1
                    ? i18nService.t('notificationUserRecovered', users[0])
                    : i18nService.t('notificationAllUsersRecovered');
                MainVue.setTooltip(msg, { msgType: 'success', closeOnNavigate: false, timeout: 6000 });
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
                    localStorageService.setLocalUserLoggedOut(user, true);
                    if (loginService.getLoggedInUsername() === user) {
                        loginService.logout();
                    }
                } else {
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
                this.loggedOutLocalUsers = localStorageService.getLoggedOutLocalUsers();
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
            this.loggedOutLocalUsers = localStorageService.getLoggedOutLocalUsers();
            if (currentlyLoggedInUser && !this.allUsersList.includes(currentlyLoggedInUser)) {
                this.allUsersList.unshift(currentlyLoggedInUser);
            }
            this.user = this.allUsersList && this.allUsersList.length > 0 ? null : localStorageService.getLastActiveUser();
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

.add-user-btn {
    margin-left: auto;
    flex-shrink: 0;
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
        width: 13.2rem;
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
            width: 25.8rem;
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

    /* add user modal options */
    .add-user-options {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }
    .add-user-option-btn {
        display: flex !important;
        align-items: center;
        width: 100%;
        text-align: left;
        height: auto !important;
        padding: 12px 16px !important;
        line-height: 1.4 !important;
    }
    .add-user-option-label {
        flex: 1;
    }
    .add-user-option-arrow {
        font-size: 1.2rem;
        color: #aaa;
        margin-left: 8px;
    }

    /* recover local users */
    .recover-users-btn {
        display: inline;
        margin: 0;
        padding: 0;
        border: none;
        border-radius: 0;
        background: none;
        box-shadow: none;
        cursor: pointer;
        color: #337ab7;
        font-size: 1.5rem;
        font-weight: 500;
    }
    .recover-users-btn:hover {
        color: #286090;
        text-decoration: underline;
    }
    .recover-user-list {
        display: flex;
        flex-direction: column;
    }
    .switch-user-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 10px;
        border: 1px solid #d0d0d0;
        border-radius: 4px;
    }
    .recover-user-row {
        padding: 6px 10px;
        border: 1px solid #d0d0d0;
        border-radius: 4px;
    }
    .recover-user-row + .recover-user-row {
        margin-top: 6px;
    }
    .recover-user-row .ui-user-name {
        flex: 1;
        min-width: 0;
    }
    .modal-wide ::v-deep > .ui-modal {
        max-width: 900px;
    }
</style>
