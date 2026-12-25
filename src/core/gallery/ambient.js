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
const SHADES = 12;
const BAR_LENGTH = 128;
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

    const width = media?.naturalWidth || (media?.readyState >= 2 && media.videoWidth) || 0;
    const height = media?.naturalHeight || (media?.readyState >= 2 && media.videoHeight) || 0;

    if (typeof document === 'undefined' || !width || !height) {
        return false;
    }

    const reduced = redraw(media, [0, 0, width, height], blank(REDUCED, REDUCED));

    copies.set(src, redraw(reduced, [0, 0, REDUCED, REDUCED], blank(COPY, COPY)));

    return true;
}

/*
 * The outermost pixels of the tiny copy, one row or column of them, are reduced to a dozen shades and drawn back
 * out over the length of the bar. What lies between two shades is blended by the drawing itself, which makes a soft
 * gradient along the edge; across the bar the canvas is one pixel wide and stretched.
 */
export function paintEdge(canvas, src, axis, side) {
    const copy = copies.get(src);

    if (!canvas || !copy) {
        return false;
    }

    const across = axis === 'x';
    const at = side === 'end' ? COPY - 1 : 0;
    const shades = redraw(copy, across ? [at, 0, 1, COPY] : [0, at, COPY, 1], across ? blank(1, SHADES) : blank(SHADES, 1));

    canvas.width = across ? 1 : BAR_LENGTH;
    canvas.height = across ? BAR_LENGTH : 1;
    redraw(shades, [0, 0, shades.width, shades.height], canvas);

    return true;
}
