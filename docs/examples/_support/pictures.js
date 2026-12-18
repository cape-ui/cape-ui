/**
 * A drawn placeholder picture as an SVG data URL: a sky, a sun and two ridges in one hue.
 * The examples use these instead of photographs, so nothing is loaded from another host.
 *
 * @param {{ hue: number, width?: number, height?: number }} options
 */
export function picture({ hue, width = 1200, height = 800 }) {
    const sun = Math.round(Math.min(width, height) * 0.11);
    const ridge = (base, lift) => [
        `M0 ${height * base}`,
        `C${width * 0.2} ${height * (base - lift)} ${width * 0.35} ${height * (base + lift * 0.4)} ${width * 0.55} ${height * (base - lift * 0.6)}`,
        `S${width * 0.85} ${height * (base - lift * 1.2)} ${width} ${height * (base - lift * 0.2)}`,
        `V${height} H0 Z`,
    ].join(' ');

    const svg = [
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
        `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">`,
        `<stop offset="0" stop-color="hsl(${hue} 62% 30%)"/><stop offset="1" stop-color="hsl(${(hue + 40) % 360} 72% 68%)"/>`,
        `</linearGradient></defs>`,
        `<rect width="${width}" height="${height}" fill="url(#sky)"/>`,
        `<circle cx="${width * 0.72}" cy="${height * 0.3}" r="${sun}" fill="hsl(${(hue + 60) % 360} 90% 86%)"/>`,
        `<path d="${ridge(0.7, 0.16)}" fill="hsl(${hue} 46% 24%)"/>`,
        `<path d="${ridge(0.86, 0.1)}" fill="hsl(${hue} 52% 14%)"/>`,
        `</svg>`,
    ].join('');

    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const SCENES = [
    ['Harbour at first light', 205],
    ['Pine ridge', 150],
    ['Dunes after rain', 32],
    ['Heather moor', 285],
    ['Quarry lake', 178],
    ['Orchard in October', 12],
    ['Salt flats', 232],
    ['Lighthouse path', 340],
];

const slug = (caption) => caption.toLowerCase().replaceAll(' ', '-');

/** A list in the shape `Gallery`, `Lightbox` and `openLightbox` read. */
export function pictures(count = SCENES.length) {
    return SCENES.slice(0, count).map(([caption, hue]) => ({
        src: picture({ hue }),
        thumb: picture({ hue, width: 336, height: 224 }),
        caption,
        filename: `${slug(caption)}.svg`,
    }));
}
