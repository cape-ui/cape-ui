import { inject, provide } from 'vue';
import { defaultTheme, mergeTheme } from '../../core/theme/theme.js';

export { defaultTheme, defineTheme, mergeTheme, resolveTheme } from '../../core/theme/theme.js';

export const THEME_KEY = Symbol.for('cape-ui.theme');

/**
 * Hands a theme to the current subtree, layered over whatever theme is already in effect. For
 * a whole application, install the `cape` plugin with a `theme` instead.
 */
export function provideTheme(theme) {
    const parent = inject(THEME_KEY, defaultTheme);

    provide(THEME_KEY, mergeTheme(parent, theme));
}

/**
 * The theme in effect, or one section of it. Components read their defaults and class tables
 * from here and never from the style modules directly.
 */
export function useTheme(section = null) {
    const theme = inject(THEME_KEY, defaultTheme);

    return section === null ? theme : (theme[section] ?? defaultTheme[section] ?? {});
}
