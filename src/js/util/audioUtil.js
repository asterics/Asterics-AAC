import {util} from "./util.js";

let audioUtil = {};

let _beeping = false;
let _audioStream = null;
let _mediaRecorder = null;
let _isRecording = false;
let _isVolumeRecording = false;
let _currentAudioSource = null;

let _recMicVolumeIntervalHandler = null;
let _analyserNode = null;
let _mediaStreamAudioSourceNode = null;
let _audioContext = null;
let _micVolumeCallbacks = [];

/**
 * starts recording audio from microphone
 *
 * @param dataCallback callback function that is called passing recorded data as {base64: base64RecordedData, mimeType: dataMimeType} after recording is stopped
 * @return {Promise<void>} promise that resolves after recording has started, rejected if user doesn't allow it.
 */
audioUtil.record = async function (dataCallback) {
    // see https://web.dev/media-recording-audio/
    if (!dataCallback) {
        return;
    }
    if (!_audioStream) {
        _audioStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    }
    if (!_audioStream) {
        log.warn('no access to audio stream!');
        return Promise.reject();
    }

    let mimeTypes = ['audio/webm', 'audio/ogg', 'audio/mp4'];
    let supportedTypes = mimeTypes.filter((type) => MediaRecorder.isTypeSupported(type));
    if (supportedTypes.length === 0) {
        log.warn('recorder supports no mimeType');
        return;
    }

    const recordedChunks = [];
    audioUtil.stopRecording();
    _mediaRecorder = new MediaRecorder(_audioStream, { mimeType: supportedTypes[0] });

    _mediaRecorder.addEventListener('dataavailable', function (e) {
        if (e.data.size > 0) recordedChunks.push(e.data);
    });

    _mediaRecorder.addEventListener('stop', async function () {
        let blob = new Blob(recordedChunks);
        let base64 = await blobToBase64(blob);
        dataCallback({
            base64: base64,
            mimeType: supportedTypes[0]
        });
    });

    _isRecording = true;
    _mediaRecorder.start();
};

audioUtil.stopRecording = function () {
    if (_mediaRecorder) {
        _isRecording = false;
        _mediaRecorder.stop();
        _audioStream.getTracks().forEach((track) => {
            track.stop();
        });
        _audioStream = null;
        _mediaRecorder = null;
    }
};

audioUtil.isRecording = function () {
    return _isRecording;
};

/**
 * starts recording from microphone and passes current values to given callback
 * @param valueCallback called with parameters (volume, frequency) where volume is in range [0..100] and frequency is the
 *                      frequency in Hz where the maximum volume was registered
 * @return {Promise<void>}
 */
audioUtil.addMicVolumeCallback = async function (valueCallback) {
    // thanks to https://jameshfisher.com/2021/01/18/measuring-audio-volume-in-javascript/
    if (!valueCallback) {
        return;
    }
    if (!_micVolumeCallbacks.includes(valueCallback)) {
        _micVolumeCallbacks.push(valueCallback);
    }
    await startMicVolumeRecording();
};

audioUtil.removeMicVolumeCallback = function (valueCallback) {
    _micVolumeCallbacks = _micVolumeCallbacks.filter((c) => c !== valueCallback);
    if (_micVolumeCallbacks.length === 0) {
        audioUtil.stopRecordMicVolume();
    }
};

audioUtil.stopRecordMicVolume = function () {
    clearInterval(_recMicVolumeIntervalHandler);
    if (_mediaStreamAudioSourceNode) {
        _mediaStreamAudioSourceNode.disconnect();
        _mediaStreamAudioSourceNode = null;
    }
    if (_audioContext) {
        _audioContext.close();
        _audioContext = null;
    }
    if (_audioStream) {
        _audioStream.getTracks().forEach((track) => {
            track.stop();
        });
        _audioStream = null;
    }
    _micVolumeCallbacks = [];
    _isVolumeRecording = false;
};

/**
 * plays audio from base64 encoded string
 *
 * @param base64
 * @param options.onended optional callback that is called after audio playback was ended.
 * @return Promise that is resolved if audio was started
 */
audioUtil.playAudio = function (base64, options) {
    options = options || {};
    let buffer = util.base64ToArrayBuffer(base64);
    return audioUtil.playAudioUint8(buffer, options);
};

/**
 * plays audio data
 * @param arrayBuffer audio data as ArrayBuffer
 * Stops audio that is currently played by this util, so there is only one audio at a time.
 * @param options.onended optional callback that is called after audio playback was ended.
 * @return Promise that is resolved with true if audio was started, with false if it could not be decoded or was
 *         stopped/replaced by other audio before it started.
 */
audioUtil.playAudioUint8 = function (arrayBuffer, options) {
    options = options || {};
    audioUtil.stopAudio();
    return new Promise((resolve) => {
        let context = new (window.AudioContext || window.webkitAudioContext)();
        let source = context.createBufferSource();
        _currentAudioSource = source;
        source.connect(context.destination);

        context.decodeAudioData(arrayBuffer, play, (e) => {
            log.warn('error decoding audio', e);
            resolve(false);
        });

        function play(audioBuffer) {
            if (_currentAudioSource !== source) {
                // stopped or replaced while decoding
                resolve(false);
                return;
            }
            source.buffer = audioBuffer;
            source.onended = () => {
                if (options.onended) {
                    options.onended();
                }
            };
            source.start(0);
            resolve(true);
        }
    });
};

audioUtil.waitForAudioEnded = async function () {
    await new Promise((resolve) => {
        if (_currentAudioSource) {
            _currentAudioSource.addEventListener('ended', () => {
                resolve();
            });
        } else {
            resolve();
        }
    });
};

audioUtil.stopAudio = function () {
    let source = _currentAudioSource;
    _currentAudioSource = null;
    if (!source) {
        return;
    }
    try {
        source.stop();
    } catch (e) {
        // source was not started yet (still decoding), it won't start because it isn't the current source anymore
    }
};

/**
 * see https://stackoverflow.com/a/29641185/9219743
 * @param duration of the tone in milliseconds. Default is 50
 * @param frequency of the tone in hertz. default is 440
 * @param volume of the tone. Default is 1, off is 0.
 * @param type of tone. Possible values are sine, square, sawtooth, triangle, and custom. Default is sine.
 * @param callback to use on end of tone
 */
audioUtil.beep = async function (frequency, duration, volume, type, callback) {
    if (_beeping) {
        return;
    }
    return new Promise(resolve => {
        _beeping = true;
        let audioCtx = new (window.AudioContext || window.webkitAudioContext || window.audioContext)();

        let oscillator = audioCtx.createOscillator();
        let gainNode = audioCtx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        gainNode.gain.value = volume || gainNode.gain.value;
        oscillator.frequency.value = frequency || 800;
        oscillator.type = type || oscillator.type;
        oscillator.onended = function () {
            _beeping = false;
            if (callback) {
                callback();
            }
            resolve();
        };
        oscillator.start(audioCtx.currentTime);
        oscillator.stop(audioCtx.currentTime + (duration || 50) / 1000);
        setTimeout(() => {
            _beeping = false;
        }, 1000);
    })
};

audioUtil.beepHigh = function () {
    audioUtil.beep(1600);
};

audioUtil.beepHighDouble = function () {
    audioUtil.beep(1600);
    setTimeout(() => {
        audioUtil.beep(1600);
    }, 100);
};

async function startMicVolumeRecording() {
    //thanks to https://jameshfisher.com/2021/01/18/measuring-audio-volume-in-javascript/
    if (_isVolumeRecording) {
        return;
    }
    _isVolumeRecording = true;
    if (!_audioStream) {
        _audioStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    }
    if (!_audioStream) {
        log.warn('no access to audio stream!');
        return Promise.reject();
    }
    _audioContext = new AudioContext();
    _mediaStreamAudioSourceNode = _audioContext.createMediaStreamSource(_audioStream);
    let sampleRate = _audioContext.sampleRate;
    _analyserNode = _audioContext.createAnalyser();
    _analyserNode.fftSize = 2048;
    _mediaStreamAudioSourceNode.connect(_analyserNode);

    const pcmData = new Uint8Array(_analyserNode.fftSize);
    const frequencyData = new Uint8Array(_analyserNode.frequencyBinCount);
    _recMicVolumeIntervalHandler = setInterval(() => {
        _analyserNode.getByteTimeDomainData(pcmData);
        _analyserNode.getByteFrequencyData(frequencyData);
        let volumeSum = 0;
        for (const amplitude of pcmData) {
            volumeSum += Math.abs(128 - amplitude);
        }
        let volume = util.mapRange(volumeSum / pcmData.length, 0, 128, 0, 100);

        let maxFrequencyVol = -Infinity;
        let maxFrequency = 0;
        for (let i = 0; i < frequencyData.length; i++) {
            if (frequencyData[i] > maxFrequencyVol) {
                maxFrequencyVol = frequencyData[i];
                maxFrequency = util.mapRange(
                    i,
                    0,
                    frequencyData.length - 1,
                    0,
                    sampleRate / 2
                );
            }
        }

        for (let valueCallback of _micVolumeCallbacks) {
            valueCallback(volume, maxFrequency);
        }
    }, 43); // 48000 / 2048 = 46,9 => 1/46.9 = 0.043 = 43ms
}

function blobToBase64(blob) {
    return new Promise((resolve, _) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            log.debug(reader.result);
            let base64 = reader.result.substring(reader.result.indexOf(',') + 1);
            resolve(base64);
        };
        reader.readAsDataURL(blob);
    });
}

export { audioUtil };
