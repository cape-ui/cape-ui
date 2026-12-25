import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const FOLDERS = ['src', 'docs/.vitepress/theme', 'docs/examples'];
const SOURCE = /\.(vue|js|ts|css|html|svg)$/;
const BLUR = /(?<![\w.-])(?:blur\(\s*(?:[\d.]|var\(|calc\()[^;'"`]*?\)|(?:backdrop-)?blur-(?:xs|sm|md|lg|xl|2xl|3xl|\[[^\]]+\]|\([^)]+\))(?![\w-])|backdrop-blur(?![\w-]))|<feGaussianBlur/g;

/** Every blur the maintainer agreed to: small surfaces over a picture. A new entry needs the maintainer's yes first. */
export const AGREED_BLURS = {
    'src/vue/gallery/Gallery.vue': ['backdrop-blur-sm', 'backdrop-blur-sm', 'backdrop-blur-sm', 'blur(6px)', 'blur(6px)'],
    'src/vue/gallery/Lightbox.vue': ['blur(16px)', 'blur(12px)'],
    'src/vue/gallery/Thumbnails.vue': ['backdrop-blur-sm'],
};

export function blursOf(source) {
    return source.split('\n').flatMap((line, index) => [...line.matchAll(BLUR)].map(([blur]) => ({ blur, line: index + 1 })));
}

/** The blurs of a file beyond the agreed ones; of several alike, the last ones count as new. */
export function newBlurs(source, agreed = []) {
    const open = [...agreed];

    return blursOf(source).filter(({ blur }) => {
        const at = open.indexOf(blur);

        if (at >= 0) {
            open.splice(at, 1);
        }

        return at < 0;
    });
}

export function blursToAgree() {
    return FOLDERS.flatMap((folder) => readdirSync(`${ROOT}${folder}`, { recursive: true }).map((file) => `${folder}/${file}`))
        .filter((file) => SOURCE.test(file))
        .sort()
        .flatMap((file) => newBlurs(readFileSync(`${ROOT}${file}`, 'utf8'), AGREED_BLURS[file]).map((found) => ({ file, ...found })));
}
