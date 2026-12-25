const CROP_TOLERANCE = 0.05;

const sizes = new Map();

export function ratioOf(aspect, fallback = 3 / 2) {
    const [width, height = 1] = String(aspect).split('/').map(Number);

    return width > 0 && height > 0 ? width / height : fallback;
}

export function storedSize(image) {
    const stored = image?.ambient;

    return stored?.width > 0 && stored?.height > 0 ? stored : null;
}

export function knownSize(image) {
    return storedSize(image) ?? sizes.get(image?.src) ?? null;
}

export function measureImage(src, element) {
    if (!sizes.has(src) && element?.naturalWidth > 0) {
        sizes.set(src, { width: element.naturalWidth, height: element.naturalHeight });
    }

    return sizes.get(src) ?? null;
}

export function cropsToFrame(size, ratio) {
    return size.height > 0 && Math.abs(size.width / size.height - ratio) / ratio <= CROP_TOLERANCE;
}

export function ambientAxis(size, ratio) {
    return size.width / Math.max(1, size.height) > ratio ? 'y' : 'x';
}

export function barShare(size, ratio) {
    const shape = size.width / Math.max(1, size.height);
    const covered = ambientAxis(size, ratio) === 'y' ? ratio / shape : shape / ratio;

    return Math.max(0, (1 - covered) / 2);
}

export function cssUrl(src) {
    return `url("${String(src).replace(/["\\]/g, '\\$&').replace(/\n/g, '\\a ')}")`;
}

export function ambientStyle(size, ratio, src = null) {
    const bar = { '--cape-gallery-ambient-bar': `${(barShare(size, ratio) * 100).toFixed(3)}%` };

    return src ? { ...bar, '--cape-gallery-ambient-image': cssUrl(src) } : bar;
}

// ----- Bars from a frame of a video without a poster -----

const EDGE_SHARE = 0.04;
const FRAME_LENGTH = 160;
const frames = new Map();

// The frame is only ever drawn onto another canvas, never read, so a video from a server without CORS headers works too.
export function takeFrame(src, video) {
    if (frames.has(src)) {
        return true;
    }

    if (typeof document === 'undefined' || !(video?.videoWidth > 0) || video.readyState < 2) {
        return false;
    }

    const scale = Math.min(1, FRAME_LENGTH / Math.max(video.videoWidth, video.videoHeight));
    const frame = document.createElement('canvas');

    frame.width = Math.max(1, Math.round(video.videoWidth * scale));
    frame.height = Math.max(1, Math.round(video.videoHeight * scale));
    frame.getContext('2d')?.drawImage(video, 0, 0, frame.width, frame.height);
    frames.set(src, frame);

    return true;
}

export function paintEdge(canvas, src, axis, side) {
    const frame = frames.get(src);
    const context = frame ? canvas?.getContext?.('2d') : null;

    if (!context) {
        return;
    }

    const across = axis === 'x';
    const length = across ? frame.width : frame.height;
    const strip = Math.max(1, Math.round(length * EDGE_SHARE));
    const from = side === 'end' ? length - strip : 0;

    canvas.width = across ? 8 : 64;
    canvas.height = across ? 64 : 8;

    if (across) {
        context.drawImage(frame, from, 0, strip, frame.height, 0, 0, canvas.width, canvas.height);
    } else {
        context.drawImage(frame, 0, from, frame.width, strip, 0, 0, canvas.width, canvas.height);
    }
}
