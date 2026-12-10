import { audioUtil } from '../../../util/audioUtil';
import { BaseSpeechProvider } from './BaseSpeechProvider';
import { Voice } from '../Voice.js';
import { localStorageService } from '../../data/localStorageService.js';
import { urlParamService } from '../../urlParamService.js';
import { constants } from "../../../util/constants";

const ENDPOINT_SPEECH = "speech.php";
const ENDPOINT_VOICES = "voices.php";

const PROXY_BASE_URL = "https://api.asterics-foundation.org/tts/";
// const PROXY_BASE_URL = "http://localhost/php-api/public/tts/";
const PROXY_KEY_URL_PARAM = urlParamService.getAndRemoveParam(urlParamService.params.PARAM_TTS_PROXY_KEY);

/**
 * Speech provider using the azure_voices.php proxy endpoint (methods "speech" and "voices").
 * The API key is the voice server API key from the app settings.
 */
class SpeechProviderPhpProxy extends BaseSpeechProvider {
    constructor() {
        super();
        this._playing = false;
        this._url = null;
        this._key = null;
    }

    init() {
        this._url = PROXY_BASE_URL;
        if (PROXY_KEY_URL_PARAM) {
            localStorageService.saveAppSettings({ voiceServerApiKey: PROXY_KEY_URL_PARAM });
        }
        this._key = localStorageService.getAppSettings().voiceServerApiKey;
    }

    setKey(key) {
        this._key = key;
    }

    async speak(text, voice) {
        if (!this._url || !this._key) {
            log.warn("PHP proxy speech URL or key missing.");
            return;
        }
        try {
            const response = await fetch(this._url + ENDPOINT_SPEECH, {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams({
                    key: this._key,
                    method: "speech",
                    text: text,
                    voice: voice?.id,
                    providerId: voice?.ref?.providerId
                })
            });

            if (!response.ok) {
                log.error("Failed to get speech from PHP proxy", response.status);
                return;
            }

            const audioData = await response.arrayBuffer();

            this._playing = true;
            await audioUtil.playAudioUint8(audioData, {
                onended: () => {
                    this._playing = false;
                }
            });
        } catch (e) {
            this._playing = false;
            log.error("Error speaking via PHP proxy", e);
        }
    }

    async stop() {
        if (this._playing) {
            audioUtil.stopAudio();
            this._playing = false;
        }
    }

    async isSpeaking() {
        return this._playing;
    }

    async getVoicesInternal() {
        if (!this._url || !this._key) return [];

        try {
            const res = await fetch(this._url + ENDPOINT_VOICES, {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams({ key: this._key, method: "voices" })
            });
            if (!res.ok) return [];
            const objects = await res.json();
            return objects.map(proxyVoice => new Voice({
                id: proxyVoice.id,
                name: proxyVoice.name,
                lang: proxyVoice.lang,
                local: false,
                type: constants.VOICE_TYPE_TTS_PROXY,
                ref: proxyVoice
            }));
        } catch (e) {
            log.error("Failed to get voices from PHP proxy", e);
            return [];
        }
    }

    async validateSetup() {
        return !!(this._url && this._key);
    }
}

export { SpeechProviderPhpProxy };
