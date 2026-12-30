import { smallCopyOf } from './smallCopy.js';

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

export function ambientStyle(size, ratio) {
    return { '--cape-gallery-ambient-bar': `${(barShare(size, ratio) * 100).toFixed(3)}%` };
}

// ----- Bars drawn once from a tiny copy of the picture -----

const REDUCED = 256;
const COPY = 32;
const SHADES = 8;
const BAR_LENGTH = 128;
const OVERSCAN = 1 / 8;
const EXTRA_COLOUR = 0.25;
const copies = new Map();

function redraw(source, [x, y, width, height], canvas) {
    const context = canvas.getContext('2d');

    if (context) {
        context.imageSmoothingQuality = 'high';
        context.drawImage(source, x, y, width, height, 0, 0, canvas.width, canvas.height);
    }

    return canvas;
}

function blank(width, height) {
    const canvas = document.createElement('canvas');

    return Object.assign(canvas, { width, height });
}

// The copy is only ever drawn onto another canvas, never read, so media from a server without CORS headers works too.
export function takeCopy(src, media) {
    if (copies.has(src)) {
        return true;
    }

    const small = smallCopyOf(src);
    const source = small ?? media;
    const width = small?.width || media?.naturalWidth || (media?.readyState >= 2 && media.videoWidth) || 0;
    const height = small?.height || media?.naturalHeight || (media?.readyState >= 2 && media.videoHeight) || 0;

    if (typeof document === 'undefined' || !width || !height) {
        return false;
    }

    const reduced = redraw(source, [0, 0, width, height], blank(REDUCED, REDUCED));

    copies.set(src, redraw(reduced, [0, 0, REDUCED, REDUCED], blank(COPY, COPY)));

    return true;
}

function strip(across, length) {
    return across ? blank(1, length) : blank(length, 1);
}

function resized(source, across, length) {
    return redraw(source, [0, 0, source.width, source.height], strip(across, length));
}

/*
 * Saturation without reading a pixel: a shade moves away from its own grey, c + a * (c - grey). Blending with a
 * neutral tone leaves the grey, "difference" takes the share a of it off, "lighter" adds the share a of the shade.
 */
function enriched(shades) {
    const { width, height } = shades;
    const grey = blank(width, height);
    const share = blank(width, height);
    const result = blank(width, height);
    const [onGrey, onShare, onResult] = [grey, share, result].map((canvas) => canvas.getContext('2d'));

    if (!onGrey || !onShare || !onResult) {
        return shades;
    }

    onGrey.drawImage(shades, 0, 0);
    onGrey.globalCompositeOperation = 'saturation';
    onGrey.fillStyle = '#808080';
    onGrey.fillRect(0, 0, width, height);

    onShare.fillStyle = '#000';
    onShare.fillRect(0, 0, width, height);
    onShare.globalAlpha = EXTRA_COLOUR;
    onShare.drawImage(grey, 0, 0);

    onResult.drawImage(shades, 0, 0);
    onResult.globalCompositeOperation = 'difference';
    onResult.drawImage(share, 0, 0);
    onResult.globalCompositeOperation = 'lighter';
    onResult.globalAlpha = EXTRA_COLOUR;
    onResult.drawImage(shades, 0, 0);

    return result;
}

/*
 * The outermost pixels of the tiny copy, one row or column of them, are halved down to a few shades and doubled back
 * up to the length of the bar. Every doubling blends each pixel with its neighbours, so the corners a single stretch
 * leaves between two shades are rounded off again and again, which makes a soft gradient along the edge. The gradient
 * reaches a little beyond both ends of the bar, so its flat ends stay out of sight; across the bar the canvas is one
 * pixel wide and stretched.
 */
export function paintEdge(canvas, src, axis, side) {
    const copy = copies.get(src);

    if (!canvas || !copy) {
        return false;
    }

    const across = axis === 'x';
    const at = side === 'end' ? COPY - 1 : 0;
    let shades = redraw(copy, across ? [at, 0, 1, COPY] : [0, at, COPY, 1], strip(across, COPY));

    for (let length = COPY / 2; length >= SHADES; length /= 2) {
        shades = resized(shades, across, length);
    }

    shades = enriched(shades);

    for (let length = SHADES * 2; length <= BAR_LENGTH; length *= 2) {
        shades = resized(shades, across, length);
    }

    const from = BAR_LENGTH * OVERSCAN;
    const visible = BAR_LENGTH - from * 2;

    canvas.width = across ? 1 : visible;
    canvas.height = across ? visible : 1;
    redraw(shades, across ? [0, from, 1, visible] : [from, 0, visible, 1], canvas);

    return true;
}
