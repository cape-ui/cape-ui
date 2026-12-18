import { clock } from './media.js';

const SEEK_SECONDS = 5;
const FRAME_KEYS = { ',': -1, '.': 1 };

export function playedShare(seconds, duration) {
    return duration ? seconds / duration : 0;
}

export function isSilent({ muted, volume }) {
    return muted || volume === 0;
}

export function elapsedText({ time, duration }) {
    return `${clock(time)} / ${clock(duration)}`;
}

export function seekStep(duration) {
    return duration ? SEEK_SECONDS / duration : 0.05;
}

export function audibleVolume(video) {
    return isSilent(video) ? 0 : video.volume;
}

export function volumeText(video) {
    return `${Math.round(audibleVolume(video) * 100)} %`;
}

export function frameKeyDirection(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) {
        return 0;
    }

    return FRAME_KEYS[event.key] ?? 0;
}

export function stepFrameOnKey(event, video) {
    const direction = frameKeyDirection(event);

    if (!direction) {
        return;
    }

    event.preventDefault();
    event.stopPropagation();
    video.stepFrame(direction);
}
