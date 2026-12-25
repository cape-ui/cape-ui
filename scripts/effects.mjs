import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const FOLDERS = ['src', 'docs/.vitepress/theme', 'docs/examples'];
const SOURCE = /\.(vue|js|ts|css|html|svg)$/;

const EFFECTS = {
    blur: /(?<![\w.-])(?:blur\(\s*(?:[\d.]|var\(|calc\()[^;'"`]*?\)|(?:backdrop-)?blur-(?:xs|sm|md|lg|xl|2xl|3xl|\[[^\]]+\]|\([^)]+\))(?![\w-])|backdrop-blur(?![\w-]))|<feGaussianBlur/g,
    // A spinner and a skeleton, `animate-spin` and `animate-pulse`, are cheap and need no word.
    'endless animation': /(?<=animation(?:-iteration-count)?:[^;{}]*)\binfinite\b|(?<![\w-])animate-(?:ping|bounce)(?![\w-])|(?<![\w-])animate-\[[^\]]*infinite[^\]]*\]|iterations:\s*Infinity|repeatCount="indefinite"/g,
};

/** Every effect the maintainer agreed to. A new entry needs the maintainer's yes first. */
export const AGREED_EFFECTS = {
    'src/vue/display/ShimmerText.vue': ['infinite', 'infinite'],
    'src/vue/gallery/Gallery.vue': ['backdrop-blur-sm', 'backdrop-blur-sm', 'backdrop-blur-sm', 'blur(6px)', 'blur(6px)'],
    'src/vue/gallery/Lightbox.vue': ['blur(16px)', 'blur(12px)'],
    'src/vue/gallery/Thumbnails.vue': ['backdrop-blur-sm'],
};

export function effectsOf(source) {
    return source.split('\n').flatMap((text, index) => Object.entries(EFFECTS)
        .flatMap(([kind, pattern]) => [...text.matchAll(pattern)].map(([effect]) => ({ kind, effect, line: index + 1 }))));
}

/** The effects of a file beyond the agreed ones; of several alike, the last ones count as new. */
export function newEffects(source, agreed = []) {
    const open = [...agreed];

    return effectsOf(source).filter(({ effect }) => {
        const at = open.indexOf(effect);

        if (at >= 0) {
            open.splice(at, 1);
        }

        return at < 0;
    });
}

export function effectsToAgree() {
    return FOLDERS.flatMap((folder) => readdirSync(`${ROOT}${folder}`, { recursive: true }).map((file) => `${folder}/${file}`))
        .filter((file) => SOURCE.test(file))
        .sort()
        .flatMap((file) => newEffects(readFileSync(`${ROOT}${file}`, 'utf8'), AGREED_EFFECTS[file]).map((found) => ({ file, ...found })));
}
