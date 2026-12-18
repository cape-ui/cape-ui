import { getCurrentInstance, inject, provide, ref } from 'vue';
import { TOAST_VARIANTS, createToastQueue } from '../../core/overlays/toasts.js';

export const TOASTS_KEY = Symbol('cape-ui.toasts');

export function createToasts() {
    const queue = createToastQueue();
    const items = ref([]);

    queue.subscribe((state) => {
        items.value = state.items;
    });

    const api = (request) => queue.show(request);

    TOAST_VARIANTS.forEach((variant) => {
        api[variant] = queue[variant];
    });

    api.items = items;
    api.show = queue.show;
    api.act = queue.act;
    api.dismiss = queue.dismiss;
    api.clear = queue.clear;

    return api;
}

const providedHere = new WeakMap();

export function provideToasts() {
    const toasts = createToasts();
    provide(TOASTS_KEY, toasts);

    const instance = getCurrentInstance();
    if (instance) {
        providedHere.set(instance, toasts);
    }

    return toasts;
}

/**
 * The telling half, for the root component that provides it and any component below. Without a
 * host the messages go nowhere rather than throwing: a missing toast must never break the
 * action it reports on.
 */
export function useToast() {
    // inject() only reads ancestors, so the component that called provideToasts() finds its own here.
    const toasts = providedHere.get(getCurrentInstance()) ?? inject(TOASTS_KEY, null);

    if (!toasts) {
        if (import.meta.env?.DEV) {
            console.warn('[cape] useToast() found no provideToasts() in this component or above it; its messages are not shown.');
        }

        return createToasts();
    }

    return toasts;
}
