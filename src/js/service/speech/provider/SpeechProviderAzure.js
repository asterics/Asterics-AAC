import { constants } from '../../../util/constants';
import { localStorageService } from '../../data/localStorageService';
import { BaseHttpAudioSpeechProvider } from './BaseHttpAudioSpeechProvider';
import { Voice } from '../Voice.js';

const AZURE_KEY = "AZURE_KEY";
const AZURE_REGION = "AZURE_REGION";

class SpeechProviderAzure extends BaseHttpAudioSpeechProvider {
    constructor() {
        super();
        this._subscriptionKey = null;
        this._region = null;
    }

    init() {
        this._subscriptionKey = window.azureKey || localStorageService.get(AZURE_KEY);
        this._region = window.azureRegion || localStorageService.get(AZURE_REGION);
    }

    hasVoicePitchRateParams(voiceId = null) {
        return true;
    }

    async fetchAudioData(text, voice, options, signal) {
        if (!this._subscriptionKey || !this._region) {
            log.warn("MS Speech credentials missing.");
            return null;
        }

        const voiceId = voice?.id || "en-US-JennyNeural";
        const url = `https://${this._region}.tts.speech.microsoft.com/cognitiveservices/v1`;
        const escapedText = escapeXml(text);

        const ssml = `
    <speak version='1.0' xml:lang='en-US'>
        <voice name='${escapeXml(voiceId)}'>
            ${escapedText}
        </voice>
    </speak>`;

        const response = await this._fetchWithRetry(url, {
            method: "POST",
            signal,
            headers: {
                "Ocp-Apim-Subscription-Key": this._subscriptionKey,
                "Content-Type": "application/ssml+xml",
                "X-Microsoft-OutputFormat": "audio-16khz-32kbitrate-mono-mp3"
            },
            body: ssml
        });

        if (!response.ok) {
            log.error("Failed to get speech from MS service", response.status);
            return null;
        }
        return response.arrayBuffer();
    }

    async getVoicesInternal() {
        if (!this._subscriptionKey || !this._region) return [];

        try {
            const url = `https://${this._region}.tts.speech.microsoft.com/cognitiveservices/voices/list`;
            const res = await fetch(url, {
                headers: {
                    "Ocp-Apim-Subscription-Key": this._subscriptionKey
                }
            });
            if (!res.ok) return [];
            let objects = await res.json();
            return objects.map(azureVoice => new Voice({
                id: azureVoice.ShortName,
                name: `${azureVoice.DisplayName} (${azureVoice.Gender}, ${azureVoice.Locale}, MS Azure TTS)`,
                lang: azureVoice.Locale,
                type: constants.VOICE_TYPE_MS_AZURE,
                local: false
            }));
        } catch (e) {
            log.error("Failed to get voices", e);
            return [];
        }
    }

    async validateSetup() {
        return !!(this._subscriptionKey && this._region);
    }
}

function escapeXml(str) {
    return str.replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;')
              .replace(/'/g, '&apos;');
}

export { SpeechProviderAzure };