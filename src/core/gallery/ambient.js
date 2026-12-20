const CROP_TOLERANCE = 0.05;

const sizes = new Map();

export function ratioOf(aspect, fallback = 3 / 2) {
    const [width, height = 1] = String(aspect).split('/').map(Number);

    return width > 0 && height > 0 ? width / height : fallback;
}

export function knownSize(image) {
    const stored = image?.ambient;

    return stored?.width > 0 && stored?.height > 0 ? stored : sizes.get(image?.src) ?? null;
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

export function ambientStyle(size, ratio, src) {
    return {
        '--cape-gallery-ambient-bar': `${(barShare(size, ratio) * 100).toFixed(3)}%`,
        '--cape-gallery-ambient-image': cssUrl(src),
    };
}
