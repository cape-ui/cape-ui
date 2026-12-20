import { ratioOf } from './ambient.js';

const VIDEO_FILE = /\.(mp4|m4v|mov|webm|ogv)$/i;

export const EMBED_ALLOW = 'autoplay; fullscreen; picture-in-picture; encrypted-media';

export function playerRatio(item) {
    return ratioOf(item?.aspect, 16 / 9);
}

export function playerFrame(ratio) {
    return { '--cape-gallery-player-ratio': String(ratio) };
}

export function kindOf(item) {
    if (item?.type === 'video' || item?.type === 'embed') {
        return item.type;
    }

    if (item?.type) {
        return 'image';
    }

    try {
        return VIDEO_FILE.test(new URL(item?.src ?? '', window.location.href).pathname) ? 'video' : 'image';
    } catch {
        return 'image';
    }
}

export function isVideo(item) {
    return kindOf(item) === 'video';
}

export function isEmbed(item) {
    return kindOf(item) === 'embed';
}

export function isImage(item) {
    return kindOf(item) === 'image';
}

export function isPlayable(item) {
    return kindOf(item) !== 'image';
}

export function stillOf(item) {
    return isPlayable(item) ? item.poster ?? null : item?.src ?? null;
}

export function thumbnailOf(item) {
    return item?.thumb ?? stillOf(item);
}

export function firstFrame(src) {
    return src.includes('#') ? src : `${src}#t=0.1`;
}

export function clock(seconds) {
    const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
    const minutes = Math.floor((total % 3600) / 60);
    const rest = String(total % 60).padStart(2, '0');

    return total >= 3600 ? `${Math.floor(total / 3600)}:${String(minutes).padStart(2, '0')}:${rest}` : `${minutes}:${rest}`;
}
