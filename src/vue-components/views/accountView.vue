<template>
    <div class="overflow-content account-view">
        <header-icon full-header="true"></header-icon>
        <account-change-user />
        <div class="bottom-spacer"></div>
    </div>
</template>

<script>
import HeaderIcon from '../../vue-components/components/headerIcon.vue';
import AccountChangeUser from './user/accountChangeUser.vue';

export default {
    components: { HeaderIcon, AccountChangeUser }
};
</script>

<style scoped>
.account-view {
    /* no width jump when a scrollbar appears */
    scrollbar-gutter: stable;
}
</style>
