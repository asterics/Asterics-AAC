<template>
    <div class="container-fluid ui-page">
        <div class="ui-content ui-content-narrow">
            <h2 class="ui-title">{{ $t('TAB_USER_SETTINGS') }}</h2>
            <template v-if="currentUser">
                <div class="ui-card user-info">
                    <div class="ui-user-header">
                        <span class="ui-user-icon"><i class="fas fa-user" aria-hidden="true"></i></span>
                        <span class="ui-card-title ui-user-name">{{ currentUser }}</span>
                        <span class="ui-user-type">
                            <i class="me-1" :class="isLocalUser ? 'fas fa-desktop' : 'fas fa-cloud ui-user-cloud'" aria-hidden="true"></i>
                            {{ isLocalUser ? $t('userTypeLocal') : $t('userTypeCloud') }}
                        </span>
                    </div>
                    <ui-separator class="user-info-separator" />
                    <dl class="user-info-details">
                        <div v-if="createdDate">
                            <dt>{{ $t('accountCreated') }}</dt>
                            <dd>{{ createdDate }}</dd>
                        </div>
                        <div>
                            <dt>{{ $t('grids') }}</dt>
                            <dd>
                                <i v-if="gridCount === null" class="fas fa-spinner fa-spin" aria-hidden="true"></i>
                                <span v-else>{{ gridCount }}</span>
                            </dd>
                        </div>
                        <div v-if="contentLangName">
                            <dt>{{ $t('gridContentLanguage') }}</dt>
                            <dd>{{ contentLangName }}</dd>
                        </div>
                        <div v-if="voiceName">
                            <dt>{{ $t('voice') }}</dt>
                            <dd>{{ voiceName }}</dd>
                        </div>
                    </dl>
                </div>
                <section aria-labelledby="deleteUserSectionTitle">
                    <h3 id="deleteUserSectionTitle" class="ui-subtitle delete-user-section-title">{{ $t('deleteUserPermanently') }}</h3>
                    <div class="delete-user-section-row">
                        <p class="ui-text mb-0 delete-user-section-text">{{ isLocalUser ? $t('deleteLocalUserDescription') : $t('deleteCloudUserDescription') }}</p>
                        <ui-button variant="secondary" @click="showDeleteModal = true">
                            <i class="fas fa-trash-alt me-2" aria-hidden="true"></i>{{ $t('deleteUserAccount') }}
                        </ui-button>
                    </div>
                </section>
                <p class="ui-tip">{{ onlyLogoutHint }}</p>
            </template>
        </div>
        <ui-modal v-if="showDeleteModal" :title="$t('deleteUserPermanently')" icon="fas fa-trash-alt" @close="closeDeleteModal">
            <form id="deleteUserForm" class="ui-form" autocomplete="off" @submit.prevent="deleteUser">
                <template v-if="isLocalUser">
                    <p>{{ $t('CONFIRM_REMOVE_USER_LOCAL', [currentUser]) }}</p>
                    <i18n path="typeUsernameToConfirm" tag="label" for="deleteUserConfirmName" class="ui-label confirm-label">
                        <template #user><strong>{{ currentUser }}</strong></template>
                    </i18n>
                    <ui-input
                        id="deleteUserConfirmName"
                        type="text"
                        autocapitalize="none"
                        spellcheck="false"
                        maxlength="16"
                        v-model="confirmName"
                    />
                </template>
                <template v-else>
                    <label for="deleteUserPassword" class="ui-label confirm-label">{{ $t('CONFIRM_DELETE_USER_ONLINE', [currentUser]) }}</label>
                    <ui-input
                        id="deleteUserPassword"
                        type="password"
                        :class="{ invalid: !!deleteError }"
                        autocomplete="current-password"
                        v-model="password"
                        @input="deleteError = null"
                    />
                </template>
                <p v-if="deleteError" class="ui-error"><i class="fas fa-times me-1"></i>{{ deleteError }}</p>
            </form>
            <template #footer>
                <ui-button variant="secondary" @click="closeDeleteModal">{{ $t('cancel') }}</ui-button>
                <ui-button type="submit" form="deleteUserForm" variant="danger" :disabled="!canDelete || deleting">
                    <i class="fas fa-trash-alt me-2" aria-hidden="true"></i>{{ $t('delete') }}<i v-if="deleting" class="fas fa-spinner fa-spin ms-2"></i>
                </ui-button>
            </template>
        </ui-modal>
    </div>
</template>

<script>
import { i18nService } from '../../../js/service/i18nService';
import { loginService } from '../../../js/service/loginService';
import { localStorageService } from '../../../js/service/data/localStorageService';
import { databaseService } from '../../../js/service/data/databaseService';
import { dataService } from '../../../js/service/data/dataService';
import { MetaData } from '../../../js/model/MetaData';
import { speechService } from '../../../js/service/speechService';
import { constants } from '../../../js/util/constants';
import { MainVue } from '../../../js/vue/mainVue';
import $ from '../../../js/externals/jquery';
import UiButton from '../../components/ui-button.vue';
import UiInput from '../../components/ui-input.vue';
import UiModal from '../../components/ui-modal.vue';
import UiSeparator from '../../components/ui-separator.vue';

export default {
    components: { UiButton, UiInput, UiModal, UiSeparator },
    data() {
        return {
            currentUser: localStorageService.getAutologinUser() || loginService.getLoggedInUsername(),
            confirmName: '',
            password: '',
            deleteError: null,
            deleting: false,
            showDeleteModal: false,
            gridCount: null,
            createdAt: null,
            contentLangName: null,
            voiceName: null
        };
    },
    computed: {
        isLocalUser() {
            return localStorageService.getSavedLocalUsers().includes(this.currentUser);
        },
        canDelete() {
            return this.isLocalUser ? this.confirmName.trim() === this.currentUser : !!this.password;
        },
        createdDate() {
            if (!this.createdAt) {
                return null;
            }
            let options = { year: 'numeric', month: 'long', day: 'numeric' };
            return new Date(this.createdAt).toLocaleDateString(i18nService.getAppLang() || undefined, options);
        },
        onlyLogoutHint() {
            let key = this.isLocalUser ? 'onlyLogoutInsteadLocal' : 'onlyLogoutInstead';
            return i18nService.t(key, i18nService.t('logout'), i18nService.t('TAB_CHANGE_USER'));
        }
    },
    methods: {
        async loadAccountInfo() {
            this.loadLanguageAndVoice();
            // same count as in "Manage grids", without the global grid
            let grids = await dataService.getGrids(false, true);
            this.gridCount = grids.length;
            // the first metadata object is created together with the user, its id contains the creation time
            let metadata = await databaseService.getObject(MetaData);
            let ids = [].concat(metadata || []).map((object) => object.id).sort();
            let match = ids.length ? ids[0].match(/-(\d{12,})-/) : null;
            this.createdAt = match ? parseInt(match[1]) : null;
        },
        async loadLanguageAndVoice() {
            // content language and voice are settings of this device, not synchronized
            let userSettings = localStorageService.getUserSettings(this.currentUser);
            let langName = i18nService.getContentLangReadable();
            let automatic = i18nService.t('automatic');
            this.contentLangName = userSettings.contentLang ? langName : `${langName} (${automatic})`;
            let voiceId = userSettings.voiceConfig ? userSettings.voiceConfig.preferredVoice : null;
            let voices = voiceId ? await speechService.getVoicesInitialized() : [];
            // older data saved the voice name instead of the id, same fallback as in speechService
            let voice = voices.find((v) => v.id === voiceId) || voices.find((v) => v.name === voiceId);
            this.voiceName = voice ? voice.name : automatic.charAt(0).toUpperCase() + automatic.slice(1);
        },
        closeDeleteModal() {
            if (this.deleting) {
                return;
            }
            this.showDeleteModal = false;
            this.confirmName = '';
            this.password = '';
            this.deleteError = null;
        },
        deleteUser() {
            if (!this.canDelete || this.deleting) {
                return;
            }
            if (this.isLocalUser) {
                this.deleteLocalUser();
            } else {
                this.deleteOnlineUser();
            }
        },
        deleteLocalUser() {
            let user = this.currentUser;
            let localSettings = localStorageService.getUserSettings(user);
            localStorageService.removeLocalUser(user);
            loginService.logout();
            databaseService.deleteDatabase(user);
            this.onDeleted(user, localSettings, 'notificationUserDeleted');
        },
        async deleteOnlineUser() {
            let user = this.currentUser;
            this.deleting = true;
            this.deleteError = null;
            let deleteStatus = await loginService.deleteOnlineUser(user, this.password);
            this.deleting = false;
            if (deleteStatus === loginService.DELETE_SUCCESS) {
                let localSettings = localStorageService.getUserSettings(user);
                localStorageService.removeLocalUser(user);
                databaseService.deleteDatabase(user);
                loginService.logout();
                this.onDeleted(user, localSettings, 'successRemovedOnlineUser');
            } else if (deleteStatus === loginService.DELETE_FAILED_WRONG_PASSWORD) {
                this.deleteError = i18nService.t('errorRemovingOnlineUserWrongPass', user);
            } else {
                this.deleteError = i18nService.t('errorRemovingOnlineUser', user);
            }
        },
        onDeleted(user, localSettings, notificationKey) {
            this.showDeleteModal = false;
            $(document).trigger(constants.EVENT_USER_DELETED, [user, localSettings]);
            MainVue.setTooltip(i18nService.t(notificationKey, user), { msgType: 'success', closeOnNavigate: false, timeout: 6000 });
            this.$emit('open-users');
        }
    },
    mounted() {
        if (this.currentUser) {
            this.loadAccountInfo();
        }
    }
};
</script>

<style scoped>
.user-info {
    margin-bottom: 24px;
}
.user-info-separator {
    margin: 12px 0;
}
.user-info-details {
    margin: 0;
}
.user-info-details > div {
    display: flex;
    gap: 16px;
}
.user-info-details > div + div {
    margin-top: 4px;
}
.user-info-details dt {
    flex: 0 0 16rem;
    font-weight: normal;
    color: #555;
}
.user-info-details dt::first-letter {
    text-transform: uppercase;
}
.user-info-details dd {
    margin: 0;
    font-weight: bold;
}
.delete-user-section-title {
    margin-bottom: 4px;
}
.delete-user-section-row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 12px 24px;
}
.delete-user-section-text {
    flex: 1 1 26rem;
    min-width: 0;
}
.confirm-label {
    font-weight: normal;
}
</style>
