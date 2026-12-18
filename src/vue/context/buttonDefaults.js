import { inject } from 'vue';
import { provideTheme, useTheme } from './theme.js';

/** The pre-theme way of seeding the Button: still honoured, and it wins over the theme where both are set. */
export const BUTTON_DEFAULTS_KEY = Symbol('cape-ui.button-defaults');

/**
 * Hand the Button component a set of application-wide defaults — size, variant. The same as
 * `provideTheme({ button: defaults })`; kept for callers written before the theme existed.
 *
 * @param {{ size?: 'sm' | 'md' | 'lg', variant?: string }} defaults
 */
export function provideButtonDefaults(defaults) {
    provideTheme({ button: defaults ?? {} });
}

/**
 * @returns {{ size?: string, variant?: string, ripple?: boolean }}
 */
export function useButtonDefaults() {
    const theme = useTheme('button');
    const legacy = inject(BUTTON_DEFAULTS_KEY, null);

    return legacy ? { ...theme, ...legacy } : theme;
}
