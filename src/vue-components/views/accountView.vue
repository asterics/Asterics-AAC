<template>
    <div class="overflow-content account-view">
        <header-icon full-header="true"></header-icon>
        <nav-tabs :value="currentTab" :tab-labels="visibleTabs" @input="openTab" />
        <account-change-user v-if="currentTab === TABS.TAB_CHANGE_USER" @create-user="openTab(TABS.TAB_CREATE_USER, $event)" />
        <account-create-user v-if="currentTab === TABS.TAB_CREATE_USER" :initial-type="selectedCreateType" />
        <account-user-settings v-if="currentTab === TABS.TAB_USER_SETTINGS" @open-users="openTab(TABS.TAB_CHANGE_USER)" />
        <div class="bottom-spacer"></div>
    </div>
</template>

<script>
import HeaderIcon from '../../vue-components/components/headerIcon.vue';
import NavTabs from '../components/nav-tabs.vue';
import AccountChangeUser from './user/accountChangeUser.vue';
import AccountCreateUser from './user/accountCreateUser.vue';
import AccountUserSettings from './user/accountUserSettings.vue';
import { loginService } from '../../js/service/loginService';
import { localStorageService } from '../../js/service/data/localStorageService';
import { constants } from '../../js/util/constants';
import $ from '../../js/externals/jquery';

const TABS = {
    TAB_CHANGE_USER: 'TAB_CHANGE_USER',
    TAB_CREATE_USER: 'TAB_CREATE_USER',
    TAB_USER_SETTINGS: 'TAB_USER_SETTINGS'
};

function isLoggedIn() {
    return !!(localStorageService.getAutologinUser() || loginService.getLoggedInUsername());
}

const USER_EVENTS = [constants.EVENT_DB_INITIALIZED, constants.EVENT_DB_CLOSED, constants.EVENT_USER_DELETED];

export default {
    components: { HeaderIcon, NavTabs, AccountChangeUser, AccountCreateUser, AccountUserSettings },
    props: {
        tab: { type: String, default: null },
        createType: { type: String, default: null }
    },
    data() {
        let loggedIn = isLoggedIn();
        let tabAllowed = TABS[this.tab] && (this.tab !== TABS.TAB_USER_SETTINGS || loggedIn);
        return {
            TABS: TABS,
            currentTab: tabAllowed ? this.tab : TABS.TAB_CHANGE_USER,
            selectedCreateType: this.createType,
            loggedIn: loggedIn
        };
    },
    computed: {
        visibleTabs() {
            return Object.keys(TABS).filter((tab) => tab !== TABS.TAB_USER_SETTINGS || this.loggedIn);
        }
    },
    watch: {
        loggedIn(loggedIn) {
            if (!loggedIn && this.currentTab === TABS.TAB_USER_SETTINGS) {
                this.openTab(TABS.TAB_CHANGE_USER);
            }
        }
    },
    methods: {
        // a tab click always starts the wizard at step 1, only the create buttons skip it
        openTab(tab, createType = null) {
            this.currentTab = tab;
            this.selectedCreateType = createType;
            this.$el.scrollTop = 0;
        },
        updateLoggedIn() {
            this.loggedIn = isLoggedIn();
        }
    },
    mounted() {
        USER_EVENTS.forEach((event) => $(document).on(event, this.updateLoggedIn));
    },
    beforeDestroy() {
        USER_EVENTS.forEach((event) => $(document).off(event, this.updateLoggedIn));
    }
};
</script>

<style scoped>
.account-view {
    /* no width jump when a scrollbar appears */
    scrollbar-gutter: stable;
}
</style>
