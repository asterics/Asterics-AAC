<template>
    <div id="syncVisualizationWrapper" class="user-status">
        <ui-separator></ui-separator>
        <div class="user-status-row">
            <span v-if="currentUser && !isLocalUser" class="user-status-icon user-status-icon-cloud" :title="cloudSyncState | translate">
                <i class="fas fa-cloud" aria-hidden="true"></i>
                <span class="user-status-badge" :class="'user-status-badge-' + cloudSyncState">
                    <i v-show="syncState === constants.DB_SYNC_STATE_SYNCINC" class="fas fa-sync-alt fa-spin"></i>
                    <i v-show="syncState === constants.DB_SYNC_STATE_SYNCED" class="fas fa-check"></i>
                    <i v-show="syncState === constants.DB_SYNC_STATE_STOPPED" class="fas fa-pause"></i>
                    <i v-show="syncState === constants.DB_SYNC_STATE_ONLINEONLY" class="fas fa-globe"></i>
                    <i v-show="!syncState || syncState === constants.DB_SYNC_STATE_FAIL" class="fas fa-times"></i>
                </span>
            </span>
            <span v-if="currentUser && isLocalUser" class="user-status-icon" :title="$t('offlineUserAccount')">
                <i class="fas fa-desktop" aria-hidden="true"></i>
                <span v-if="cachingImages" class="user-status-badge" :title="$t('cachingImages')">
                    <i class="fas fa-sync-alt fa-spin"></i>
                </span>
            </span>
            <span v-if="!currentUser" class="user-status-icon user-status-icon-warning" :title="$t('notLoggedIn')">
                <i class="fas fa-user-slash" aria-hidden="true"></i>
            </span>
            <span class="user-status-text hide-mobile">
                <span v-if="currentUser" class="user-status-name">{{ currentUser }}</span>
                <span v-if="currentUser && !isLocalUser" class="user-status-hint">{{ cloudSyncState | translate }}</span>
                <span v-if="currentUser && isLocalUser" class="user-status-hint">{{ cachingImages ? $t('cachingImages') : $t('offlineUserAccount') }}</span>
                <span v-if="!currentUser" class="user-status-hint user-status-hint-warning">{{ $t('notLoggedIn') }}</span>
            </span>
        </div>
    </div>
</template>

<script>
import { constants } from '../../js/util/constants';
import UiSeparator from './ui-separator.vue';

export default {
    components: { UiSeparator },
    props: {
        currentUser: { type: String, default: null },
        isLocalUser: { type: Boolean, default: false },
        syncState: { type: String, default: null }
    },
    data() {
        return {
            constants: constants
        };
    },
    computed: {
        cloudSyncState() {
            return this.syncState || constants.DB_SYNC_STATE_FAIL;
        },
        cachingImages() {
            return this.syncState === constants.DB_SYNC_STATE_SYNCINC;
        }
    }
};
</script>

<style scoped>
.user-status {
    flex: 0 0 auto;
    margin: 0 8px;
}

.user-status-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 6px;
}

.user-status-icon {
    position: relative;
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 3.4rem;
    height: 3.4rem;
    border-radius: 50%;
    background-color: #ececec;
    color: #555;
    font-size: 1.5rem;
}

.user-status-icon-cloud {
    background-color: #e7f1fb;
    color: #337ab7;
}

.user-status-icon-warning {
    background-color: #fbeaea;
    color: #c9302c;
    font-size: 1.4rem;
}

.user-status-badge {
    position: absolute;
    right: -4px;
    bottom: -3px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.6rem;
    height: 1.6rem;
    border: 2px solid white;
    border-radius: 50%;
    background-color: #337ab7;
    color: white;
    font-size: 0.7rem;
}

.user-status-badge-DB_SYNC_STATE_SYNCED {
    background-color: #1e8449;
}

.user-status-badge-DB_SYNC_STATE_STOPPED {
    background-color: #888;
}

.user-status-badge-DB_SYNC_STATE_FAIL {
    background-color: #c9302c;
}

.user-status-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
    line-height: 1.3;
}

.user-status-name {
    overflow: hidden;
    color: #222;
    font-size: 1.4rem;
    font-weight: bold;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.user-status-hint {
    color: #666;
    font-size: 1.2rem;
}

.user-status-hint-warning {
    color: #c9302c;
}

.user-status-hint::first-letter {
    text-transform: uppercase;
}

@media (max-width: 850px) {
    .user-status {
        margin: 0 4px;
    }

    .user-status-row {
        justify-content: center;
        padding: 10px 0;
    }
}
</style>
