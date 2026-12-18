import { inject, provide } from 'vue';

export const TRANSLATOR_KEY = Symbol.for('cape-ui.translator');

function interpolate(line, replace) {
    let result = String(line);

    for (const [token, value] of Object.entries(replace)) {
        result = result.replace(new RegExp(`:${token}`, 'g'), String(value));
    }

    return result;
}

/**
 * Hand the components a translator and a locale.
 *
 * Every wording a component brings on its own is an English source string, passed through `t`
 * as its key with `:token` placeholders. Without a translator the English string is shown as
 * it is, which is a working default, not an error.
 *
 * @param {{ t?: (key: string, replace?: Record<string, string|number>) => string, locale?: string }} translator
 */
export function provideTranslator(translator = {}) {
    provide(TRANSLATOR_KEY, translator);
}

/**
 * @returns {{ t: (key: string, replace?: Record<string, string|number>) => string, locale: string }}
 */
export function useTranslator() {
    const translator = inject(TRANSLATOR_KEY, null);

    return {
        t: translator?.t ?? ((key, replace = {}) => interpolate(key, replace)),
        locale: translator?.locale ?? 'en',
    };
}
