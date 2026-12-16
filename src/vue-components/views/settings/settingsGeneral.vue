<template>
    <div>
        <div class="srow">
            <div class="eleven columns">
                <h3 class="mt-2">{{ $t('applicationLanguage') }}</h3>
                <div class="srow">
                    <label class="three columns" for="inLanguage">{{ $t('selectLanguage') }}</label>
                    <select class="five columns" id="inLanguage" v-model="appSettings.appLang" @change="saveAppSettings(appSettings)">
                        <option value="">{{ $t('automatic') }}</option>
                        <option v-for="lang in allLanguages.filter(langObject => appLanguages.includes(langObject.code))" :value="lang.code">{{lang | extractTranslationAppLang}} ({{lang.code}})</option>
                    </select>
                </div>
                <div class="srow" style="margin-bottom: 0.5em">
                    <span class="fa fa-info-circle"></span>
                    <span class="break-word">
                    <i18n path="ifTheTranslationForYourLanguageIsNotAvailable" tag="span">
                        <template v-slot:crowdin>
                            <a href="https://crowdin.com/project/asterics-grid" target="_blank">crowdin.com</a>
                        </template>
                    </i18n>
                </span>
                </div>
            </div>
        </div>
        <div class="srow">
            <div class="eleven columns">
                <h3>{{ $t('lockUserInterface') }}</h3>
                <div class="srow">
                    <label class="three columns" for="unlockPass">{{ $t('passcodeForUnlockingUserInterface') }}</label>
                    <input class="five columns" id="unlockPass" type="number" v-model="appSettings.unlockPasscode" @input="appSettings.unlockPasscode = appSettings.unlockPasscode.substring(0, 6); saveAppSettings(appSettings)" :placeholder="$t('noPasscodeBracket')"/>
                    <button class="three columns" @click="appSettings.unlockPasscode = null; saveAppSettings(appSettings)">{{ $t('reset') }}</button>
                </div>
            </div>
        </div>
        <div class="srow">
            <div class="eleven columns">
                <h3 class="mt-2">{{ $t('notifications') }}</h3>
                <div>
                    <slider-input :label="'intervalForRemindingMakeBackups'" unit="days" id="backupReminderInterval" min="0" max="100" step="1" v-model.number="metadata.notificationConfig.backupNotifyIntervalDays" @change="saveMetadata(metadata)"/>
                </div>
            </div>
        </div>
        <div class="srow">
            <accordion :acc-label="$t('advancedGeneralSettings')" class="eleven columns">
                <div class="srow">
                    <input id="chkSyncNavigation" type="checkbox" v-model="appSettings.syncNavigation" @change="saveAppSettings(appSettings)"/>
                    <label for="chkSyncNavigation">{{ $t('synchronizeNavigationAndLockedState') }}</label>
                </div>
                <div v-if="currentUser" class="delete-user">
                    <span class="delete-user-title">{{ isOnlineUser ? $t('deleteUserAccount') : $t('modalTitleDeleteUser') }}</span>
                    <i18n path="deleteUserSentence" tag="p" class="ui-hint delete-user-hint">
                        <template #deleteLink>
                            <button type="button" class="ui-link delete-user-link" @click="openDeleteModal">{{ $t('permanentlyDelete') }}</button>
                        </template>
                        <template #user>{{ currentUser }}</template>
                    </i18n>
                </div>
            </accordion>
        </div>
        <ui-modal v-if="showDeleteModal" :title="$t('deleteUserAccount')" icon="fas fa-trash-alt" @close="closeDeleteModal">
            <form class="ui-form" autocomplete="off" @submit.prevent="deleteOnlineUser">
                <p>{{ deleteText }}</p>
                <label for="deleteUserPassword" class="ui-label">{{ $t('password') }}</label>
                <ui-input
                    id="deleteUserPassword"
                    type="password"
                    :class="{ invalid: !!deleteError }"
                    autocomplete="current-password"
                    v-model="deletePassword"
                    @input="deleteError = null"
                />
                <p v-if="deleteError" class="ui-error"><i class="fas fa-times me-1"></i>{{ deleteError }}</p>
            </form>
            <template #footer>
                <ui-button variant="secondary" :disabled="deleting" @click="closeDeleteModal">{{ $t('cancel') }}</ui-button>
                <ui-button variant="danger" :disabled="!deletePassword || deleting" @click="deleteOnlineUser">
                    <i class="fas fa-trash-alt me-2"></i>{{ $t('delete') }}<i v-if="deleting" class="fas fa-spinner fa-spin ms-2"></i>
                </ui-button>
            </template>
        </ui-modal>
        <ui-modal v-if="showDeleteLocalModal" :title="$t('modalTitleDeleteUser')" icon="fas fa-trash-alt" @close="showDeleteLocalModal = false">
            <p>{{ deleteLocalText }}</p>
            <template #footer>
                <ui-button variant="secondary" @click="showDeleteLocalModal = false">{{ $t('cancel') }}</ui-button>
                <ui-button variant="danger" @click="deleteLocalUser">
                    <i class="fas fa-trash-alt me-2"></i>{{ $t('delete') }}
                </ui-button>
            </template>
        </ui-modal>
    </div>
</template>

<script>
    import {i18nService} from "../../../js/service/i18nService";
    import Accordion from "../../components/accordion.vue";
    import SliderInput from '../../modals/input/sliderInput.vue';
    import { settingsSaveMixin } from './settingsSaveMixin';
    import { loginService } from '../../../js/service/loginService';
    import { localStorageService } from '../../../js/service/data/localStorageService';
    import { databaseService } from '../../../js/service/data/databaseService';
    import { constants } from '../../../js/util/constants';
    import { Router } from '../../../js/router';
    import { MainVue } from '../../../js/vue/mainVue';
    import $ from '../../../js/externals/jquery';
    import UiModal from '../../components/ui-modal.vue';
    import UiButton from '../../components/ui-button.vue';
    import UiInput from '../../components/ui-input.vue';

    export default {
        components: { SliderInput, Accordion, UiModal, UiButton, UiInput },
        props: ["metadata", "appSettings", "userSettingsLocal"],
        mixins: [settingsSaveMixin],
        data() {
            return {
                appLanguages: i18nService.getAppLanguages(),
                allLanguages: i18nService.getAllLanguages(),
                currentUser: localStorageService.getAutologinUser() || loginService.getLoggedInUsername(),
                showDeleteModal: false,
                deletePassword: '',
                deleteError: null,
                deleting: false,
                showDeleteLocalModal: false
            }
        },
        computed: {
            isOnlineUser() {
                // also true for one-time logins, they are not saved
                return !!this.currentUser && !localStorageService.getSavedLocalUsers().includes(this.currentUser);
            },
            deleteText() {
                return i18nService.t('CONFIRM_DELETE_USER_ONLINE', this.currentUser);
            },
            deleteLocalText() {
                return i18nService.t('CONFIRM_REMOVE_USER_LOCAL', this.currentUser);
            }
        },
        methods: {
            openDeleteModal() {
                this.deletePassword = '';
                this.deleteError = null;
                if (this.isOnlineUser) {
                    this.showDeleteModal = true;
                } else {
                    this.showDeleteLocalModal = true;
                }
            },
            deleteLocalUser() {
                let user = this.currentUser;
                let localSettings = localStorageService.getUserSettings(user);
                localStorageService.removeLocalUser(user);
                loginService.logout();
                databaseService.deleteDatabase(user);
                this.showDeleteLocalModal = false;
                $(document).trigger(constants.EVENT_USER_DELETED, [user, localSettings]);
                MainVue.setTooltip(i18nService.t('notificationUserDeleted', user), { msgType: 'success', closeOnNavigate: false, timeout: 6000 });
                Router.toLogin();
            },
            closeDeleteModal() {
                if (!this.deleting) {
                    this.showDeleteModal = false;
                }
            },
            async deleteOnlineUser() {
                let user = this.currentUser;
                if (!this.deletePassword || this.deleting) {
                    return;
                }
                this.deleting = true;
                this.deleteError = null;
                let deleteStatus = await loginService.deleteOnlineUser(user, this.deletePassword);
                this.deleting = false;
                if (deleteStatus === loginService.DELETE_SUCCESS) {
                    let localSettings = localStorageService.getUserSettings(user);
                    localStorageService.removeLocalUser(user);
                    databaseService.deleteDatabase(user);
                    loginService.logout();
                    this.showDeleteModal = false;
                    $(document).trigger(constants.EVENT_USER_DELETED, [user, localSettings]);
                    MainVue.setTooltip(i18nService.t('successRemovedOnlineUser', user), { msgType: 'success', closeOnNavigate: false, timeout: 6000 });
                    Router.toLogin();
                } else if (deleteStatus === loginService.DELETE_FAILED_WRONG_PASSWORD) {
                    this.deleteError = i18nService.t('errorRemovingOnlineUserWrongPass', user);
                } else {
                    this.deleteError = i18nService.t('errorRemovingOnlineUser', user);
                }
            }
        },
        async mounted() {
        }
    }
</script>

<style scoped>
    .fa-info-circle {
        color: #266697;
        margin-right: 0.25em;
    }
    h2 {
        margin-bottom: 0.5em;
    }
    h3 {
        margin-bottom: 0.5em;
    }
    .srow {
        margin-bottom: 1.5em;
    }
    .delete-user {
        padding-top: 1.5em;
        border-top: 1px solid #ddd;
    }
    .delete-user-title {
        font-weight: bold;
    }
    .delete-user-hint {
        margin: 2px 0 0 0;
        color: #555;
    }
    
    .delete-user-link,
    .delete-user-link:hover,
    .delete-user-link:focus {
        margin: 0;
        padding: 0;
        border: none;
        border-radius: 2px;
        box-shadow: none;
        background: none;
        font: inherit;
        line-height: inherit;
    }
    .delete-user-link:focus-visible {
        outline: 2px solid #337ab7;
        outline-offset: 2px;
    }
</style>