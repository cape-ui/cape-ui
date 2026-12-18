const SAMPLE = 16;
const LIGHTNESS_FLOOR = 0.42;
const LIGHTNESS_CEILING = 0.82;
const COLOUR_PULL = 4;
const SATURATION_BOOST = 1.15;
const CROP_TOLERANCE = 0.05;

const samples = new Map();

export function ratioOf(aspect) {
    const [width, height = 1] = String(aspect).split('/').map(Number);

    return width > 0 && height > 0 ? width / height : 3 / 2;
}

export function knownSample(image) {
    return image?.ambient ?? samples.get(image?.src) ?? null;
}

export async function sampleImage(src, element) {
    if (!samples.has(src)) {
        samples.set(src, readEdges(element) ?? readEdges(await corsCopy(src)));
    }

    return samples.get(src);
}

function corsCopy(src) {
    const copy = new Image();
    copy.crossOrigin = 'anonymous';
    copy.src = src;

    return copy.decode().then(() => copy, () => null);
}

function readEdges(element) {
    if (!element?.naturalWidth) {
        return null;
    }

    const canvas = document.createElement('canvas');
    canvas.width = SAMPLE;
    canvas.height = SAMPLE;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.imageSmoothingQuality = 'high';

    try {
        context.drawImage(element, 0, 0, SAMPLE, SAMPLE);
        const pixels = context.getImageData(0, 0, SAMPLE, SAMPLE).data;
        const edges = {
            left: averageEdge(pixels, 0, 2, true),
            right: averageEdge(pixels, SAMPLE - 2, SAMPLE, true),
            top: averageEdge(pixels, 0, 2, false),
            bottom: averageEdge(pixels, SAMPLE - 2, SAMPLE, false),
        };

        return Object.values(edges).includes(null) ? null : { ...edges, width: element.naturalWidth, height: element.naturalHeight };
    } catch {
        return null;
    }
}

export function cropsToFrame(sample, ratio) {
    return sample.height > 0 && Math.abs(sample.width / sample.height - ratio) / ratio <= CROP_TOLERANCE;
}

export function ambientAxis(sample, ratio) {
    return sample.width / Math.max(1, sample.height) > ratio ? 'y' : 'x';
}

export function ambientStyle(sample, ratio) {
    const [from, to] = ambientAxis(sample, ratio) === 'y' ? [sample.top, sample.bottom] : [sample.left, sample.right];

    return { '--cape-gallery-ambient-from': balance(from), '--cape-gallery-ambient-to': balance(to) };
}

function channels(hex) {
    return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
}

function toHex(values) {
    return `#${values.map((value) => Math.round(value).toString(16).padStart(2, '0')).join('')}`;
}

/*
 * Lifts or lowers a colour into a lightness band, so dark edges never put a
 * black slab beside the picture and blown-out ones never glare. The colour
 * is mixed towards white or black by exactly the share that moves its
 * perceived luminance onto the nearest band edge.
 */
export function balance(hex) {
    const [red, green, blue] = channels(hex);
    const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
    const target = Math.max(LIGHTNESS_FLOOR, Math.min(LIGHTNESS_CEILING, luminance));

    if (Math.abs(target - luminance) < 0.01) {
        return hex;
    }

    const towards = target > luminance ? 255 : 0;
    const share = Math.abs(target - luminance) / Math.abs(towards / 255 - luminance);

    return toHex([red, green, blue].map((channel) => channel + (towards - channel) * share));
}

/*
 * Averages a two-pixel strip along one edge of the 16x16 thumbnail. Each
 * pixel is weighted by its chroma (max - min channel), so colourful pixels
 * count up to five times as much as grey ones: a plain average mixes every
 * hue along the edge into mud, this keeps the edge's own hue without letting
 * a single bright speck decide. Transparent pixels count by their opacity;
 * a fully transparent edge has no colour. `vertical` reads columns
 * (left/right edge), otherwise rows (top/bottom edge).
 */
export function averageEdge(pixels, from, to, vertical) {
    let red = 0;
    let green = 0;
    let blue = 0;
    let weights = 0;

    for (let along = 0; along < SAMPLE; along++) {
        for (let across = from; across < to; across++) {
            const offset = ((vertical ? along : across) * SAMPLE + (vertical ? across : along)) * 4;
            const pixel = [pixels[offset], pixels[offset + 1], pixels[offset + 2]];
            const weight = ((1 + (COLOUR_PULL * (Math.max(...pixel) - Math.min(...pixel))) / 255) * pixels[offset + 3]) / 255;

            red += pixel[0] * weight;
            green += pixel[1] * weight;
            blue += pixel[2] * weight;
            weights += weight;
        }
    }

    if (weights === 0) {
        return null;
    }

    return saturate(Math.round(red / weights), Math.round(green / weights), Math.round(blue / weights));
}

function saturate(red, green, blue) {
    const grey = 0.299 * red + 0.587 * green + 0.114 * blue;

    return toHex([red, green, blue].map((channel) => Math.max(0, Math.min(255, grey + (channel - grey) * SATURATION_BOOST))));
}
