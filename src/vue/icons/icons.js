import { inject, provide } from 'vue';

export const ICONS_KEY = Symbol('cape-ui.icons');

/**
 * Hand the Icon component a set of icon definitions.
 *
 * The package ships only the glyphs its own components draw, so an application
 * stays free to bring its own set — and pays for only the glyphs it actually uses.
 * An entry named `cape:<name>` replaces the built-in glyph of that name everywhere.
 *
 * @param {Record<string, { box: string, html: string, stroke?: boolean }>} icons
 */
export function provideIcons(icons) {
    provide(ICONS_KEY, icons ?? {});
}

/**
 * @returns {Record<string, { box: string, html: string, stroke?: boolean }>}
 */
export function useIcons() {
    return inject(ICONS_KEY, {});
}
