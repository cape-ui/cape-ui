import { createStore } from '../state/store.js';

const FALLBACK_FRAME_LENGTH = 1 / 30;
const FRAME_SAMPLES = 30;
const RESUME_MARGIN = 1;
const SEEK_GAP = 0.5;

export function clampSeek(seconds, duration) {
    return Math.min(duration, Math.max(0, seconds));
}

export function frameTime(currentTime, frameLength, direction) {
    const current = Math.floor(currentTime / frameLength + 0.001);

    return (current + direction + 0.5) * frameLength;
}

export function clampVolume(level) {
    return Math.min(1, Math.max(0, level));
}

export function bufferedEnd(ranges, time) {
    for (let range = 0; range < ranges.length; range++) {
        if (ranges.start(range) <= time && time <= ranges.end(range)) {
            return ranges.end(range);
        }
    }

    return 0;
}

export function shortestFrame(frameLength, samples, gap) {
    return samples === 0 ? gap : Math.min(frameLength, gap);
}

export function averageFrame(start, end) {
    const frames = end.frames - start.frames;

    return frames > 0 && end.time > start.time ? (end.time - start.time) / frames : null;
}

export function resumesAt(saved, duration) {
    return Boolean(saved) && saved < duration - RESUME_MARGIN;
}

/**
 * The player behind a `<video>` element: `bind` names the element, `listeners` are its media
 * events, the store follows what it plays. `onEnded` is called when a video has run out.
 *
 * @param {{onEnded?: (() => void)|null}} host
 */
export function createVideo({ onEnded = null } = {}) {
    const store = createStore({ playing: false, waiting: false, time: 0, duration: 0, buffered: 0, volume: 1, muted: false });
    const positions = new Map();
    let element = null;
    let playOnLoad = null;
    let frame = null;
    let frameLength = FALLBACK_FRAME_LENGTH;
    let frameSampler = null;

    const sourceOf = (media) => media.getAttribute('src');

    function bind(media) {
        element = media;
    }

    function play() {
        element?.play()?.catch(() => {});
    }

    function pause() {
        playOnLoad = null;
        element?.pause();
    }

    function toggle() {
        element?.paused ? play() : pause();
    }

    function queuePlay(src) {
        if (element && sourceOf(element) === src && element.readyState >= 1) {
            play();
        } else {
            playOnLoad = src;
        }
    }

    function seek(seconds) {
        if (!element || !Number.isFinite(element.duration)) {
            return;
        }

        element.currentTime = clampSeek(seconds, element.duration);
        store.set({ time: element.currentTime });
    }

    function stepFrame(direction) {
        if (!element || !Number.isFinite(element.duration)) {
            return;
        }

        pause();
        seek(frameTime(element.currentTime, frameLength, direction));
    }

    function setVolume(level) {
        const volume = clampVolume(level);

        store.set({ volume, muted: volume === 0 });

        if (element) {
            element.volume = volume;
            element.muted = volume === 0;
        }
    }

    function toggleMute() {
        const { muted, volume } = store.get();

        if (muted || volume === 0) {
            setVolume(volume || 1);
        } else {
            store.set({ muted: true });

            if (element) {
                element.muted = true;
            }
        }
    }

    function follow(media) {
        unfollow();

        const tick = () => {
            store.set({ time: media.currentTime });
            frame = requestAnimationFrame(tick);
        };

        frame = requestAnimationFrame(tick);
    }

    function unfollow() {
        if (frame !== null) {
            cancelAnimationFrame(frame);
            frame = null;
        }
    }

    function sampleFrameLength(media) {
        if (!media.requestVideoFrameCallback || frameSampler?.media === media) {
            return;
        }

        stopSampling();

        let lastTime = null;
        let samples = 0;
        let start = null;

        const onFrame = (now, { mediaTime }) => {
            const gap = lastTime === null ? 0 : mediaTime - lastTime;
            const frames = media.getVideoPlaybackQuality?.().totalVideoFrames;

            if (gap < 0 || gap > SEEK_GAP) {
                start = null;
            }

            if (frames === undefined) {
                frameLength = gap > 0.001 ? shortestFrame(frameLength, samples, gap) : frameLength;
            } else if (start === null) {
                start = { time: mediaTime, frames };
            } else {
                frameLength = averageFrame(start, { time: mediaTime, frames }) ?? frameLength;
            }

            samples += gap > 0.001 ? 1 : 0;
            lastTime = mediaTime;
            frameSampler.handle = samples < FRAME_SAMPLES ? media.requestVideoFrameCallback(onFrame) : null;
        };

        frameSampler = { media, handle: media.requestVideoFrameCallback(onFrame) };
    }

    function stopSampling() {
        if (frameSampler?.handle) {
            frameSampler.media.cancelVideoFrameCallback(frameSampler.handle);
        }

        frameSampler = null;
        frameLength = FALLBACK_FRAME_LENGTH;
    }

    const listeners = {
        loadstart() {
            unfollow();
            stopSampling();
            store.set({ time: 0, duration: 0, buffered: 0, playing: false, waiting: false });
        },
        loadedmetadata(event) {
            const media = event.target;
            const saved = positions.get(sourceOf(media));

            media.volume = store.get().volume;
            media.muted = store.get().muted;
            store.set({ duration: media.duration });

            if (resumesAt(saved, media.duration)) {
                media.currentTime = saved;
            }

            if (playOnLoad === sourceOf(media)) {
                playOnLoad = null;
                media.play()?.catch(() => {});
            }
        },
        durationchange(event) {
            store.set({ duration: event.target.duration });
        },
        timeupdate(event) {
            store.set({ time: event.target.currentTime });
            positions.set(sourceOf(event.target), store.get().time);
        },
        progress(event) {
            store.set({ buffered: bufferedEnd(event.target.buffered, event.target.currentTime) });
        },
        play() {
            store.set({ playing: true });
        },
        pause() {
            unfollow();
            store.set({ playing: false });
        },
        waiting() {
            unfollow();
            store.set({ waiting: true });
        },
        playing(event) {
            store.set({ waiting: false });
            follow(event.target);
            sampleFrameLength(event.target);
        },
        seeked(event) {
            store.set({ waiting: false, buffered: bufferedEnd(event.target.buffered, event.target.currentTime) });
        },
        ended(event) {
            unfollow();
            store.set({ playing: false });
            positions.delete(sourceOf(event.target));
            onEnded?.();
        },
    };

    function destroy() {
        unfollow();
        stopSampling();
    }

    return { store, listeners, bind, play, pause, toggle, queuePlay, seek, stepFrame, setVolume, toggleMute, destroy };
}
