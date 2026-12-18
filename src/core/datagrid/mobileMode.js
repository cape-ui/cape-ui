import { createStore } from '../state/store.js';
import { urlPrefixOf } from './tableQuery.js';

/**
 * Switches a table's `state.mode` to its narrow mode on a small screen and back, unless the
 * person chose a mode themselves. `prepare()` reads the screen and what the browser session
 * remembers, `mount()` applies it and follows the screen from then on.
 *
 * @param {{ state: Record<string, any>, key: string, breakpoint?: string, narrow?: string, wide?: string|null, remember?: boolean, url?: boolean|string }} options
 */
export function createAutoMobileMode(options) {
    const {
        state,
        key,
        breakpoint = '(max-width: 767px)',
        narrow = 'list',
        wide = null,
        remember = false,
        url = true,
    } = options;

    const storageKey = `datagrid.mode.chosen.${key}`;
    const rememberKey = `datagrid.mode.wide.${key}`;
    const store = createStore({ isNarrow: false });

    let media = null;
    let rememberedWide = wide;

    function prepare() {
        media = typeof window !== 'undefined' && window.matchMedia
            ? window.matchMedia(breakpoint)
            : null;

        store.set({ isNarrow: media ? media.matches : false });

        if (remember && typeof window !== 'undefined' && window.sessionStorage) {
            const stored = window.sessionStorage.getItem(rememberKey);
            if (stored) {
                rememberedWide = stored;
            } else if (state.mode && state.mode !== narrow) {
                rememberedWide = state.mode;
            }
        } else if (state.mode && state.mode !== narrow) {
            rememberedWide = state.mode;
        }
    }

    function alreadyChosen() {
        if (!window.sessionStorage) {
            return true;
        }

        const params = new URLSearchParams(window.location.search);
        if (params.has(`${urlPrefixOf(url)}mode`)) {
            return true;
        }

        return window.sessionStorage.getItem(storageKey) === '1';
    }

    function markChosen() {
        try {
            window.sessionStorage?.setItem(storageKey, '1');
        } catch { /* empty */ }
    }

    function saveRememberedWide(mode) {
        if (!remember) {
            return;
        }

        try {
            window.sessionStorage?.setItem(rememberKey, String(mode));
        } catch { /* empty */ }
    }

    function applyInitial() {
        if (!media) {
            return;
        }

        if (media.matches && state.mode !== narrow) {
            if (state.mode) {
                rememberedWide = state.mode;
                saveRememberedWide(state.mode);
            }
            if (!alreadyChosen()) {
                state.mode = narrow;
            }
        } else if (!media.matches && state.mode === narrow && rememberedWide) {
            if (!alreadyChosen()) {
                state.mode = rememberedWide;
            }
        }
    }

    function onChange(event) {
        store.set({ isNarrow: event.matches });

        if (event.matches) {
            if (state.mode !== narrow) {
                rememberedWide = state.mode;
                saveRememberedWide(state.mode);
                state.mode = narrow;
            }
        } else if (state.mode === narrow) {
            state.mode = rememberedWide ?? wide ?? state.mode;
        }
    }

    function trackWideChoice(mode) {
        if (mode && mode !== narrow) {
            rememberedWide = mode;
            saveRememberedWide(mode);
        }
    }

    function mount() {
        applyInitial();
        media?.addEventListener?.('change', onChange);
    }

    function destroy() {
        media?.removeEventListener?.('change', onChange);
    }

    return { store, view: store.get, subscribe: store.subscribe, prepare, mount, destroy, markChosen, trackWideChoice };
}
