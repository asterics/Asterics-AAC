<template>
    <div class="container-fluid px-0">
        <div class="row">
            <label class="col-sm-3" for="externalSpeechUrl">{{ $t('externalSpeechUrl') }}</label>
            <div class="col-sm-7">
                <input type="text" id="externalSpeechUrl" class="col-12" v-model="appSettings.externalSpeechServiceUrl" @input="onSpeechUrlInput" placeholder="http://localhost:5555"/>
            </div>
            <div class="col-sm-2 d-flex align-items-center">
                <span v-show="urlValid === undefined"><i class="fas fa-spinner fa-spin"/></span>
                <span v-show="urlValid" style="color: green" :title="$t('urlIsValid')"><i class="fas fa-check"/></span>
                <span v-show="urlValid === false" style="color: red" :title="$t('urlIsInvalid')"><i class="fas fa-times"/></span>
            </div>
        </div>
        <div class="mt-3">
            <span class="fa fa-info-circle"></span>
            <i18n path="findDetailsAt" tag="span">
                <template v-slot:link>
                    <a target="_blank" href="https://github.com/asterics/Asterics-AAC-Helper/tree/main/speech#readme">{{ $t('infoAboutExternalSpeechService') }}</a>
                </template>
            </i18n>
        </div>
    </div>
</template>

<script>
    import { speechService } from '../../../js/service/speech/speechService';
    import { settingsSaveMixin } from '../../views/settings/settingsSaveMixin';
    import { SpeechProviderCustom } from '../../../js/service/speech/provider/SpeechProviderCustom';

    export default {
        props: ['appSettings'],
        mixins: [settingsSaveMixin],
        data() {
            return {
                urlValid: null
            }
        },
        methods: {
            async onSpeechUrlInput() {
                let savedSomething = await this.saveAppSettings(this.appSettings);
                if (savedSomething) {
                    this.urlValid = undefined;
                    let providerCustom = speechService.getProviders().find(p => p instanceof SpeechProviderCustom);
                    this.urlValid = providerCustom ? await providerCustom.validateUrl(this.appSettings.externalSpeechServiceUrl) : false;
                    this.urlValid = this.appSettings.externalSpeechServiceUrl ? this.urlValid : null;
                    if (this.urlValid || !this.appSettings.externalSpeechServiceUrl) {
                        providerCustom.setUrl(this.appSettings.externalSpeechServiceUrl);
                        await speechService.updateVoicesForProvider(providerCustom);
                    }
                }
            }
        }
    }
</script>

<style scoped>
.fa-info-circle {
    color: #266697;
    margin-right: 0.25em;
}

.row {
    margin-bottom: 1em;
}
</style>
