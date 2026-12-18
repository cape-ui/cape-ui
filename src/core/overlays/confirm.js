import { createStore } from '../state/store.js';

/**
 * Holds the one dialog a view shows at a time. `ask()` hands back a promise that
 * settles when the user decides, so a caller reads as a plain question:
 *
 *     if (await confirm({ title: 'Delete photo?', variant: 'danger' })) { … }
 *
 * `defaults` are the options a question starts from; the wording among them comes from the caller.
 */
export function createConfirmDialog(defaults = {}) {
    const store = createStore({ open: false, options: { ...defaults } });

    let settle = null;

    function ask(request = {}) {
        // A second question replaces the first; the one on screen counts as declined.
        settle?.(false);

        store.set({ options: { ...defaults, ...request }, open: true });

        return new Promise((resolve) => {
            settle = resolve;
        });
    }

    function answer(accepted) {
        store.set({ open: false });
        settle?.(accepted);
        settle = null;
    }

    return { state: store.get, subscribe: store.subscribe, ask, answer };
}
