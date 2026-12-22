import { audioUtil } from '../../../util/audioUtil';
import { BaseSpeechProvider } from './BaseSpeechProvider';

const RETRY_HTTP_STATUS = [502, 503, 504];

/**
 * Base for speech providers that get the speech audio data from an HTTP source and play it on the client.
 * Only one speech is active at a time: a new speak() aborts the request and the playback of the previous one,
 * and the response of a request that was replaced in the meantime is dropped, so speeches never overlap
 * or play out of order.
 *
 * Subclasses implement fetchAudioData() instead of speak(), stop() and isSpeaking().
 */
class BaseHttpAudioSpeechProvider extends BaseSpeechProvider {
    constructor() {
        super();
        this._playing = false;
        this._audioActive = false;
        this._requestId = 0;
        this._abortController = null;
    }

    /**
     * Must be implemented by subclasses. Fetches the audio data to speak.
     * Report problems by logging and returning null (or throwing).
     *
     * @param text text to speak
     * @param voice voice to use
     * @param options speak options
     * @param signal AbortSignal that must be passed to the fetch request, it is aborted if the request is obsolete
     * @return {Promise<ArrayBuffer|null>} audio data, null if no audio could be fetched
     */
    async fetchAudioData(text, voice, options, signal) {
        throw new Error(`Method 'fetchAudioData()' must be implemented by the subclass ${this.constructor.name}.`);
    }

    /**
     * @return {Promise<boolean|void>} resolves after the audio started playing. Resolves to false if no audio could
     *     be fetched or played. Resolves to undefined if the speech was replaced or stopped in the meantime.
     */
    async speak(text, voice, options) {
        this._cancelRequest();
        const requestId = this._requestId;
        this._abortController = new AbortController();
        try {
            const audioData = await this.fetchAudioData(text, voice, options, this._abortController.signal);
            if (requestId !== this._requestId) {
                return;
            }
            if (!audioData || audioData.byteLength === 0) {
                log.warn(`${this.constructor.name} got no audio data.`);
                return false;
            }
            this._audioActive = true;
            const started = await audioUtil.playAudioUint8(audioData, {
                onended: () => {
                    if (requestId === this._requestId) {
                        this._playing = false;
                        this._audioActive = false;
                    }
                }
            });
            if (requestId !== this._requestId) {
                return;
            }
            this._playing = started;
            this._audioActive = started;
            return started;
        } catch (e) {
            if (requestId !== this._requestId) {
                return;
            }
            log.error(`Error speaking via ${this.constructor.name}`, e);
            return false;
        }
    }

    async stop() {
        this._cancelRequest();
    }

    async isSpeaking() {
        return this._playing;
    }

    /**
     * fetch() for subclasses, retries once on network errors and on gateway errors (502/503/504).
     * These occur sporadically, e.g. for consecutive requests. A gateway error response often carries no CORS
     * headers, so the browser reports it as a "CORS"/"Failed to fetch" TypeError.
     * An aborted request is not retried. The request body must be re-sendable (e.g. string or URLSearchParams).
     */
    async _fetchWithRetry(url, options = {}) {
        try {
            const response = await fetch(url, options);
            if (!RETRY_HTTP_STATUS.includes(response.status)) {
                return response;
            }
            log.warn(`${this.constructor.name} request returned ${response.status} - retrying once`);
        } catch (e) {
            if (options.signal?.aborted) {
                throw e;
            }
            log.warn(`${this.constructor.name} request failed - retrying once`, e);
        }
        return fetch(url, options);
    }

    /**
     * Cancels the current request, if any: aborts its fetch, stops its audio and makes its pending results obsolete.
     */
    _cancelRequest() {
        this._abortController?.abort();
        this._abortController = null;
        if (this._audioActive) {
            // only stop audio of this provider (decoding or playing), not audio played by something else
            audioUtil.stopAudio();
        }
        this._playing = false;
        this._audioActive = false;
        this._requestId++;
    }
}

export { BaseHttpAudioSpeechProvider };
