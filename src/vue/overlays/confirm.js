import { getCurrentInstance, inject, provide, ref } from 'vue';
import { createConfirmDialog } from '../../core/overlays/confirm.js';

export const CONFIRM_KEY = Symbol('cape-ui.confirm');

const DEFAULTS = {
    title: '',
    message: '',
    confirmLabel: '',
    cancelLabel: '',
    variant: 'primary',
};

export function createConfirm() {
    const dialog = createConfirmDialog(DEFAULTS);
    const open = ref(dialog.state().open);
    const options = ref(dialog.state().options);

    dialog.subscribe((state) => {
        open.value = state.open;
        options.value = state.options;
    });

    return { open, options, ask: dialog.ask, answer: dialog.answer };
}

const providedHere = new WeakMap();

export function provideConfirm() {
    const confirm = createConfirm();
    provide(CONFIRM_KEY, confirm);

    const instance = getCurrentInstance();
    if (instance) {
        providedHere.set(instance, confirm);
    }

    return confirm;
}

/**
 * The asking half, for the root component that provides it and any component below. Without a
 * host it resolves to false rather than throwing: a missing dialog must never delete anything.
 */
export function useConfirm() {
    // inject() only reads ancestors, so the component that called provideConfirm() finds its own here.
    const confirm = providedHere.get(getCurrentInstance()) ?? inject(CONFIRM_KEY, null);

    if (!confirm) {
        if (import.meta.env?.DEV) {
            console.warn('[cape] useConfirm() found no provideConfirm() in this component or above it; every question is answered no.');
        }

        return () => Promise.resolve(false);
    }

    return confirm.ask;
}
