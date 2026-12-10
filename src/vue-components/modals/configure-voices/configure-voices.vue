<template>
    <div class="modal">
        <div class="modal-mask">
            <div class="modal-wrapper">
                <div class="modal-container modal-container-flex" @keydown.esc="$emit('close')">
                    <div class="modal-header">
                        <div class="row">
                            <h1 class="col">{{ $t('additionalVoices') }}</h1>
                            <div class="col-auto d-flex">
                                <a class="inline close-button" href="javascript:void(0);" @click="$emit('close')"><i class="fas fa-times"/></a>
                            </div>
                        </div>
                    </div>

                    <nav-tabs class="mb-5" :tab-labels="Object.keys(TABS)" v-model="currentTab"></nav-tabs>

                    <div class="modal-body mt-2">
                        <configure-voices-server v-if="currentTab === TABS.TAB_VOICE_SERVER" :app-settings="appSettings" @changing="$emit('changing')" @changed="$emit('changed')"></configure-voices-server>
                        <configure-voices-custom-speech v-if="currentTab === TABS.TAB_CUSTOM_SPEECH" :app-settings="appSettings" @changing="$emit('changing')" @changed="$emit('changed')"></configure-voices-custom-speech>
                    </div>

                    <div class="modal-footer modal-footer-flex">
                        <div class="button-container">
                            <div class="srow">
                                <button @click="$emit('close')" class="six columns offset-by-six">
                                    <i class="fas fa-check"/> <span>{{ $t('closeModal') }}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
    import './../../../css/modal.css';
    import NavTabs from '../../components/nav-tabs.vue';
    import ConfigureVoicesServer from './configure-voices-server.vue';
    import ConfigureVoicesCustomSpeech from './configure-voices-custom-speech.vue';

    const TAB_VOICE_SERVER = 'TAB_VOICE_SERVER';
    const TAB_CUSTOM_SPEECH = 'TAB_CUSTOM_SPEECH';
    const TABS = {TAB_VOICE_SERVER, TAB_CUSTOM_SPEECH};

    export default {
        props: ['appSettings'],
        components: {
            ConfigureVoicesCustomSpeech,
            ConfigureVoicesServer,
            NavTabs
        },
        data: function () {
            return {
                TABS: TABS,
                currentTab: TAB_VOICE_SERVER
            }
        }
    }
</script>

<style scoped>
.modal-container {
    min-height: 50vh;
}

.row {
    margin-bottom: 1em;
}
</style>
