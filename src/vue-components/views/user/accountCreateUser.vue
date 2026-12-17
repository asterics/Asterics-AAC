<template>
    <div class="account-wizard">
        <div class="container-fluid ui-page">
            <div class="ui-content ui-content-narrow">
                <div class="d-flex align-items-center ui-step-header">
                    <ui-button v-if="currentStep > 1" variant="secondary" @click="back">
                        <i class="fas fa-arrow-left me-2"></i>{{ $t('back') }}
                    </ui-button>
                    <span class="ms-auto ui-step-label">{{
                        $t('wizardStepXOfY', { current: currentStep, total: totalSteps })
                    }}</span>
                </div>
                <div
                    class="row ui-progress"
                    role="progressbar"
                    :aria-valuenow="currentStep"
                    aria-valuemin="1"
                    :aria-valuemax="totalSteps"
                >
                    <div class="col" v-for="step in totalSteps" :key="step">
                        <div class="ui-progress-segment" :class="{ active: step <= currentStep }"></div>
                    </div>
                </div>

                <!-- Step 1: choose account type -->
                <div v-if="currentStep === 1">
                    <h2 class="ui-title">{{ $t('howDoYouWantToUseAstericsGrid') }}</h2>
                    <p class="ui-subtitle">{{ $t('chooseTheMatchingAccountType') }}</p>

                    <div class="row ui-gutter-16">
                        <div class="col-12 col-md-6 d-flex" v-for="type in accountTypes" :key="type.id">
                            <ui-card
                                class="flex-fill"
                                selectable
                                :selected="selectedType === type.id"
                                :icon="type.icon"
                                :title="$t(type.title)"
                                @select="selectedType = type.id"
                            >
                                <p class="ui-card-subtitle">{{ $t(type.subtitle) }}</p>
                                <ul class="ui-dot-list">
                                    <li v-for="feature in type.features" :key="feature">{{ $t(feature) }}</li>
                                </ul>
                                <p class="ui-hint">{{ $t(type.hint) }}</p>
                                <template #actions>
                                    <ui-button
                                        :aria-pressed="(selectedType === type.id).toString()"
                                        @click.stop="selectAndContinue(type.id)"
                                    >
                                        {{ $t(type.selectLabel) }}
                                    </ui-button>
                                </template>
                            </ui-card>
                        </div>
                    </div>

                    <div class="d-flex justify-content-end ui-actions">
                        <ui-button :disabled="!selectedType" @click="next">
                            {{ $t('next') }}
                        </ui-button>
                    </div>

                    <p class="ui-tip m-0">{{ $t('youCanCancelAtAnyTime') }}</p>
                </div>

                <!-- Step 2 (online + offline): choose username -->
                <div v-if="currentStep === 2">
                    <h2 class="ui-title">{{ $t('createNewUser') }}</h2>
                    <p class="ui-subtitle">{{ $t('enterUsernameFirst') }}</p>

                    <form class="ui-form" autocomplete="off" @submit.prevent="submitUsername">
                        <label for="wizardUsername" class="ui-label">{{ $t('accountUsername') }}</label>
                        <ui-input
                            id="wizardUsername"
                            type="text"
                            :class="{ invalid: showUsernameError }"
                            name="username"
                            autocapitalize="none"
                            maxlength="16"
                            v-model.trim="username"
                            :placeholder="$t('enterUsernamePlaceholder')"
                            :aria-invalid="showUsernameError.toString()"
                            aria-describedby="wizardUsernameHelp"
                            @input="validateUsername"
                            v-focus=""
                        />
                        <p v-if="showUsernameError" class="ui-error">
                            <i class="fas fa-times me-1"></i>{{ usernameError | translate }}
                        </p>
                        <p id="wizardUsernameHelp" class="ui-text">{{ $t('usernameIdentifiesAccount') }}</p>

                        <div class="d-flex justify-content-end ui-actions">
                            <ui-button type="submit" :disabled="loading">
                                {{ selectedType === USER_TYPES.OFFLINE ? $t('createUser') : $t('next')
                                }}<i v-if="loading" class="fas fa-spinner fa-spin ms-2"></i>
                            </ui-button>
                        </div>
                    </form>

                    <p class="ui-tip m-0">{{ $t('youCanCancelAtAnyTime') }}</p>
                </div>

                <!-- Step 3 (online only): set password -->
                <div v-if="currentStep === 3 && selectedType === USER_TYPES.ONLINE">
                    <h2 class="ui-title">{{ $t('setPassword') }}</h2>
                    <p class="ui-subtitle">{{ $t('createPasswordForOnlineUser') }}</p>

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

                    <form class="ui-form" autocomplete="off" @submit.prevent="registerOnlineUser">
                        <div class="row ui-gutter-16">
                            <div class="col-12 col-md-6">
                                <label for="wizardPassword" class="ui-label">{{ $t('password') }}</label>
                                <div class="ui-input-group">
                                    <ui-input
                                        id="wizardPassword"
                                        :type="showPassword ? 'text' : 'password'"
                                        :class="{ invalid: showPasswordEmptyError }"
                                        autocomplete="new-password"
                                        v-model="password"
                                        :placeholder="$t('enterPasswordPlaceholder')"
                                        v-focus=""
                                    />
                                    <button
                                        type="button"
                                        class="ui-input-icon-btn"
                                        :aria-label="showPassword ? $t('hidePassword') : $t('showPassword')"
                                        :aria-pressed="showPassword.toString()"
                                        @click="showPassword = !showPassword"
                                    >
                                        <i :class="showPassword ? 'far fa-eye-slash' : 'far fa-eye'"></i>
                                    </button>
                                </div>
                            </div>
                            <div class="col-12 col-md-6">
                                <label for="wizardPasswordRepeat" class="ui-label">{{ $t('confirmPassword') }}</label>
                                <div class="ui-input-group">
                                    <ui-input
                                        id="wizardPasswordRepeat"
                                        :type="showPasswordRepeat ? 'text' : 'password'"
                                        :class="{ invalid: showPasswordMismatchError }"
                                        autocomplete="new-password"
                                        v-model="passwordRepeat"
                                        :placeholder="$t('repeatPasswordPlaceholder')"
                                    />
                                    <button
                                        type="button"
                                        class="ui-input-icon-btn"
                                        :aria-label="showPasswordRepeat ? $t('hidePassword') : $t('showPassword')"
                                        :aria-pressed="showPasswordRepeat.toString()"
                                        @click="showPasswordRepeat = !showPasswordRepeat"
                                    >
                                        <i :class="showPasswordRepeat ? 'far fa-eye-slash' : 'far fa-eye'"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                        <p v-if="showPasswordEmptyError" class="ui-error mt-2">
                            <i class="fas fa-times me-1"></i>{{ $t('pleaseEnterAPassword') }}
                        </p>
                        <p v-if="showPasswordMismatchError" class="ui-error mt-2">
                            <i class="fas fa-times me-1"></i>{{ $t('passwordsDoNotMatch') }}
                        </p>
                        <p class="ui-tip">{{ $t('passwordTip') }}</p>

                        <div class="ui-info-box">
                            <i class="fas fa-shield-alt ui-info-icon ui-info-icon-success" aria-hidden="true"></i>
                            <div>
                                <p class="ui-info-title">{{ $t('privacyAndSecurity') }}</p>
                                <p class="ui-info-text">{{ $t('usernameStoredUnencrypted') }}</p>
                                <p class="ui-info-text">
                                    {{ $t('revokeConsentByMail', { email: 'office@asterics-foundation.org' }) }}
                                </p>
                                <a :href="privacyUrl" class="ui-link">{{
                                    $t('moreAboutPrivacy')
                                }}</a>
                            </div>
                        </div>

                        <div class="d-flex align-items-center ui-checkbox">
                            <input type="checkbox" id="wizardPrivacyConsent" v-model="privacyConsent" />
                            <label for="wizardPrivacyConsent">
                                <i18n path="iAcceptPrivacyPolicy" tag="span">
                                    <template v-slot:link>
                                        <a href="app/privacy_en.html?back=account" class="ui-link">{{
                                            $t('privacyPolicy')
                                        }}</a>
                                    </template>
                                    <template v-slot:linkDe>
                                        <a href="app/privacy_de.html?back=account" class="ui-link">{{
                                            $t('privacyPolicy')
                                        }}</a>
                                    </template>
                                </i18n>
                            </label>
                        </div>
                        <p v-if="passwordSubmitted && !privacyConsent" class="ui-error">
                            <i class="fas fa-times me-1"></i>{{ $t('pleaseAcceptPrivacyPolicy') }}
                        </p>
                        <div v-if="registerFailed" class="ui-error">
                            <i class="fas fa-times me-1"></i>{{ $t('registeringFailed') }}
                            <ul class="ui-error-list" v-if="registerErrors.length">
                                <li v-for="error in registerErrors" :key="error">{{ error }}</li>
                            </ul>
                        </div>

                        <div class="d-flex justify-content-between align-items-center ui-actions">
                            <p class="ui-tip m-0 me-3">{{ $t('youCanCancelAtAnyTime') }}</p>
                            <ui-button type="submit" class="flex-shrink-0" :disabled="loading">
                                {{ $t('createOnlineUser') }}<i v-if="loading" class="fas fa-spinner fa-spin ms-2"></i>
                            </ui-button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { Router } from '../../../js/router';
import { loginService } from '../../../js/service/loginService';
import { localStorageService } from '../../../js/service/data/localStorageService';
import { i18nService } from '../../../js/service/i18nService';
import { constants } from '../../../js/util/constants';
import { util } from '../../../js/util/util.js';
import { MainVue } from '../../../js/vue/mainVue';
import UiButton from '../../components/ui-button.vue';
import UiInput from '../../components/ui-input.vue';
import UiCard from '../../components/ui-card.vue';

const SPAM_TIME = 10000; // spambot protection

export default {
    components: { UiButton, UiInput, UiCard },
    props: {
        initialType: {
            type: String,
            default: null,
            validator: (value) => Object.values(constants.USER_TYPES).includes(value)
        }
    },
    data() {
        return {
            USER_TYPES: constants.USER_TYPES,
            currentStep: this.initialType ? 2 : 1,
            selectedType: this.initialType === constants.USER_TYPES.OFFLINE ? constants.USER_TYPES.OFFLINE : constants.USER_TYPES.ONLINE,
            loading: false,
            creationTime: new Date().getTime(),

            username: '',
            usernameError: null, // null = valid, undefined = checking
            usernameSubmitted: false,

            password: '',
            passwordRepeat: '',
            showPassword: false,
            showPasswordRepeat: false,
            privacyConsent: false,
            passwordSubmitted: false,
            registerFailed: false,
            registerErrors: [],

            accountTypes: [
                {
                    id: constants.USER_TYPES.ONLINE,
                    icon: 'fas fa-cloud',
                    title: 'onlineUserAccount',
                    subtitle: 'forMultipleDevices',
                    features: [
                        'useGridsOnMultipleDevices',
                        'automaticSynchronization',
                        'encryptedDataStorage'
                    ],
                    hint: 'requiresUsernameAndPassword',
                    selectLabel: 'selectOnlineUser'
                },
                {
                    id: constants.USER_TYPES.OFFLINE,
                    icon: 'fas fa-desktop',
                    title: 'offlineUserAccount',
                    subtitle: 'forOneDevice',
                    features: ['allGridsStoredLocally', 'fullFunctionality', 'noSynchronizationBetweenDevices'],
                    hint: 'noPasswordRequired',
                    selectLabel: 'selectOfflineUser'
                }
            ]
        };
    },
    computed: {
        totalSteps() {
            return this.selectedType === constants.USER_TYPES.ONLINE ? 3 : 2;
        },
        showUsernameError() {
            return !!this.usernameError && (!!this.username || this.usernameSubmitted);
        },
        showPasswordEmptyError() {
            return this.passwordSubmitted && !this.password;
        },
        showPasswordMismatchError() {
            return (
                !!this.password &&
                (!!this.passwordRepeat || this.passwordSubmitted) &&
                this.password !== this.passwordRepeat
            );
        },
        privacyUrl() {
            let lang = i18nService.getBaseLang(i18nService.getAppLang());
            return lang === 'de' ? 'app/privacy_de.html?back=account' : 'app/privacy_en.html?back=account';
        }
    },
    methods: {
        selectAndContinue(typeId) {
            this.selectedType = typeId;
            this.next();
        },
        next() {
            if (!this.selectedType || this.currentStep >= this.totalSteps) {
                return;
            }
            this.currentStep++;
            if (this.currentStep === 2 && this.username) {
                // type may have changed
                this.validateUsername();
            }
        },
        back() {
            if (this.currentStep > 1 && !this.loading) {
                this.currentStep--;
            }
        },

        validateUsername() {
            if (!constants.USERNAME_REGEX.test(this.username)) {
                this.usernameError = constants.VALIDATION_ERROR_REGEX;
                return;
            }
            if (this.selectedType === constants.USER_TYPES.OFFLINE) {
                let existing =
                    localStorageService.getSavedUsers().includes(this.username) ||
                    loginService.getLoggedInUsername() === this.username;
                this.usernameError = existing ? constants.VALIDATION_ERROR_EXISTING : null;
            } else {
                this.usernameError = undefined;
                util.debounce(() => this.checkOnlineUsername(), 300, 'WIZARD_CHECK_USERNAME');
            }
        },
        checkOnlineUsername() {
            let username = this.username;
            return loginService.validateUsername(username).then((code) => {
                if (username === this.username) {
                    this.usernameError = code === constants.VALIDATION_VALID ? null : code;
                }
                return code;
            });
        },
        submitUsername() {
            if (this.loading) {
                return;
            }
            this.usernameSubmitted = true;
            if (this.selectedType === constants.USER_TYPES.OFFLINE) {
                this.addOfflineUser();
                return;
            }
            if (!constants.USERNAME_REGEX.test(this.username)) {
                this.usernameError = constants.VALIDATION_ERROR_REGEX;
                return;
            }
            this.loading = true;
            this.checkOnlineUsername().then((code) => {
                this.loading = false;
                if (code === constants.VALIDATION_VALID) {
                    this.next();
                }
            });
        },
        addOfflineUser() {
            this.validateUsername();
            if (!this.username || this.usernameError) {
                return;
            }
            this.loading = true;
            loginService
                .registerOffline(this.username, this.username)
                .then(() => {
                    MainVue.setTooltip(i18nService.t('notificationOfflineUserCreated', this.username), { msgType: 'success', closeOnNavigate: false, timeout: 6000 });
                    Router.toManageGrids();
                })
                .catch(() => {
                    this.loading = false;
                });
        },

        registerOnlineUser() {
            if (this.loading) {
                return;
            }
            this.passwordSubmitted = true;
            this.registerFailed = false;
            this.registerErrors = [];
            if (!this.password || this.password !== this.passwordRepeat || !this.privacyConsent) {
                return;
            }
            let timediff = new Date().getTime() - this.creationTime;
            if (timediff < SPAM_TIME) {
                this.registerErrors = [
                    'you were too fast (spambot protection) - please try again in ' + (SPAM_TIME - timediff) + 'ms.'
                ];
                this.registerFailed = true;
                return;
            }
            this.loading = true;
            loginService
                .register(this.username, this.password)
                .then(() => {
                    MainVue.setTooltip(i18nService.t('notificationOnlineUserCreated', this.username), { msgType: 'success', closeOnNavigate: false, timeout: 6000 });
                    Router.toManageGrids();
                })
                .catch((reason) => {
                    this.loading = false;
                    this.registerFailed = true;
                    if (reason && reason.validationErrors) {
                        Object.keys(reason.validationErrors).forEach((key) => {
                            this.registerErrors = this.registerErrors.concat(reason.validationErrors[key]);
                        });
                    }
                });
        }
    }
};
</script>

<style scoped>
.account-wizard,
.account-wizard * {
    box-sizing: border-box;
}

.account-wizard {
    color: #222;
    font-size: 1.5rem;
    line-height: 1.45;
}
</style>
