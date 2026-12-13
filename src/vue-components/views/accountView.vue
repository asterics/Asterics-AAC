<template>
    <div class="overflow-content account-view">
        <header-icon full-header="true"></header-icon>
        <nav-tabs :value="currentTab" :tab-labels="Object.keys(TABS)" @input="openTab" />
        <account-change-user v-if="currentTab === TABS.TAB_CHANGE_USER" @create-user="openTab(TABS.TAB_CREATE_USER, $event)" />
        <account-create-user v-if="currentTab === TABS.TAB_CREATE_USER" :initial-type="selectedCreateType" />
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
            currentTab: TABS[this.tab] ? this.tab : defaultTab,
            selectedCreateType: this.createType
        };
    },
    methods: {
        // a tab click always starts the wizard at step 1, only the create buttons skip it
        openTab(tab, createType = null) {
            this.currentTab = tab;
            this.selectedCreateType = createType;
            this.$el.scrollTop = 0;
        }
    }
};
</script>

<style scoped>
.account-view {
    /* no width jump when a scrollbar appears */
    scrollbar-gutter: stable;
}
</style>
