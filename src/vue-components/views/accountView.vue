<template>
    <div class="overflow-content account-view">
        <header-icon full-header="true"></header-icon>
        <nav-tabs v-model="currentTab" :tab-labels="Object.keys(TABS)" variant="ui" />
        <account-change-user v-if="currentTab === TABS.TAB_CHANGE_USER" />
        <account-create-user v-if="currentTab === TABS.TAB_CREATE_USER" :initial-type="createType" />
        <div class="bottom-spacer"></div>
    </div>
</template>

<script>
import HeaderIcon from '../../vue-components/components/headerIcon.vue';
import NavTabs from '../components/nav-tabs.vue';
import AccountChangeUser from './account/accountChangeUser.vue';
import AccountCreateUser from './account/accountCreateUser.vue';
import { loginService } from '../../js/service/loginService';

const TABS = {
    TAB_CHANGE_USER: 'TAB_CHANGE_USER',
    TAB_CREATE_USER: 'TAB_CREATE_USER'
};

export default {
    components: { HeaderIcon, NavTabs, AccountChangeUser, AccountCreateUser },
    props: {
        tab: { type: String, default: null },
        createType: { type: String, default: null }
    },
    data() {
        let defaultTab = loginService.getLoggedInUsername() ? TABS.TAB_CHANGE_USER : TABS.TAB_CREATE_USER;
        return {
            TABS: TABS,
            currentTab: TABS[this.tab] ? this.tab : defaultTab
        };
    }
};
</script>

<style scoped>
.account-view {
    /* no width jump when a scrollbar appears */
    scrollbar-gutter: stable;
}
</style>
