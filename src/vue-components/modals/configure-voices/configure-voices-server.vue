<template>
    <div class="container-fluid px-0">
        <div class="row">
            <label class="col-sm-3" for="voiceServerApiKey">{{ $t('voiceServerApiKey') }}</label>
            <div class="col-sm-7">
                <input type="text" id="voiceServerApiKey" class="col-12" autocomplete="off" v-model="appSettings.voiceServerApiKey" @input="onApiKeyInput"/>
            </div>
        </div>
        <div v-if="appSettings.voiceServerApiKey" class="mt-3">
            <span v-if="voiceCount === undefined"><i class="fas fa-spinner fa-spin"></i> {{ $t('loading') }} ...</span>
            <span v-else-if="voiceCount === 0" style="color: red"><i class="fas fa-times"></i> {{ $t('voiceServerNoVoices') }}</span>
            <span v-else style="color: green"><i class="fas fa-check"></i> {{ $t('voiceServerKeyInfo', { voices: voiceCount, languages: languageCount }) }}</span>
        </div>
    </div>
</template>

<script>
    import { speechService } from '../../../js/service/speech/speechService';
    import { i18nService } from '../../../js/service/i18nService';
    import { settingsSaveMixin } from '../../views/settings/settingsSaveMixin';
    import { SpeechProviderPhpProxy } from '../../../js/service/speech/provider/SpeechProviderPhpProxy';

    export default {
        props: ['appSettings'],
        mixins: [settingsSaveMixin],
        data() {
            return {
                voiceCount: undefined,
                languageCount: 0
            }
        },
        methods: {
            getProvider() {
                return speechService.getProviders().find(p => p instanceof SpeechProviderPhpProxy);
            },
            updateInfo() {
                let provider = this.getProvider();
                let voices = speechService.getVoices().filter(v => v._provider === provider);
                this.voiceCount = voices.length;
                this.languageCount = new Set(voices.map(v => i18nService.getBaseLang(v.lang))).size;
            },
            async onApiKeyInput() {
                this.voiceCount = undefined;
                let savedSomething = await this.saveAppSettings(this.appSettings);
                if (savedSomething) {
                    let provider = this.getProvider();
                    provider.setKey(this.appSettings.voiceServerApiKey);
                    await speechService.updateVoicesForProvider(provider);
                    this.updateInfo();
                }
            }
        },
        async mounted() {
            await speechService.getVoicesInitialized();
            this.updateInfo();
        }
    }
</script>

<style scoped>
.row {
    margin-bottom: 1em;
}
</style>
