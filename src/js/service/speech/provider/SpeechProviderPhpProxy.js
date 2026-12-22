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
        this._quota = null;
    }

    init() {
        this._url = PROXY_BASE_URL;
        if (PROXY_KEY_URL_PARAM) {
            localStorageService.saveAppSettings({ voiceServerApiKey: PROXY_KEY_URL_PARAM });
        }
        this._key = localStorageService.getAppSettings().voiceServerApiKey;
    }

    hasVoicePitchRateParams(voiceId = null) {
        return false;
    }

    setKey(key) {
        this._key = key;
    }

    _updateQuota(response) {
        let limit = parseFloat(response.headers.get("X-Quota-Limit"));
        let used = parseFloat(response.headers.get("X-Quota-Used"));
        if (limit > 0 && !isNaN(used)) {
            this._quota = { limit, used };
        }
    }

    /**
     * @return {number|null} percentage of the quota used (as of the last response), null if unknown
     */
    getQuotaUsedPercent() {
        return this._quota ? Math.min((this._quota.used / this._quota.limit) * 100, 100) : null;
    }

    /**
     * Requests speech audio. Retries once on network errors and gateway errors (502/503/504), which occur
     * sporadically on the server for consecutive requests. A gateway error response carries no CORS headers,
     * so the browser reports it as a "CORS"/"Failed to fetch" TypeError.
     */
    async _fetchSpeech(text, voice) {
        const doFetch = () => fetch(this._url + ENDPOINT_SPEECH, {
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
        try {
            const response = await doFetch();
            if (![502, 503, 504].includes(response.status)) {
                return response;
            }
            log.warn("PHP proxy returned", response.status, "- retrying once");
        } catch (e) {
            log.warn("PHP proxy request failed - retrying once", e);
        }
        return doFetch();
    }

    async speak(text, voice) {
        if (!this._url || !this._key) {
            log.warn("PHP proxy speech URL or key missing.");
            return false;
        }
        try {
            const response = await this._fetchSpeech(text, voice);
            this._updateQuota(response);

            if (!response.ok) {
                log.error("Failed to get speech from PHP proxy", response.status);
                return false;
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
            return false;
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
        this._quota = null;
        if (!this._url || !this._key) return [];

        try {
            const res = await fetch(this._url + ENDPOINT_VOICES, {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams({ key: this._key, method: "voices" })
            });
            this._updateQuota(res);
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
