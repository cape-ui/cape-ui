import { createStore } from '../state/store.js';

export const TOAST_VARIANTS = ['neutral', 'info', 'success', 'warning', 'danger'];

const DURATIONS = {
    neutral: 5000,
    info: 5000,
    success: 5000,
    warning: 8000,
    danger: 10000,
};

/**
 * The messages a view floats over its content, oldest at the top.
 *
 * Wording never lives here — a caller passes the sentence it wants shown. Something that went
 * wrong stays on screen longer than something that went right, and everything leaves on its
 * own; a message that only disappears on a click piles up in a long session. `color` paints the
 * rail and the icon in a colour of the application's own instead of the variant's. An `action`
 * (`{ label, run }`) adds one button; a click runs it and takes the message away.
 */
function actionOf(action) {
    return action && typeof action.label === 'string' && action.label !== '' && typeof action.run === 'function' ? { label: action.label, run: action.run } : null;
}

export function createToastQueue() {
    const store = createStore({ items: [] });

    const timers = new Map();

    let nextId = 1;

    function show(request = {}) {
        const toast = typeof request === 'string' ? { message: request } : request;
        const variant = TOAST_VARIANTS.includes(toast.variant) ? toast.variant : 'neutral';

        const entry = {
            id: nextId++,
            variant,
            title: toast.title ?? '',
            message: toast.message ?? '',
            duration: toast.duration ?? DURATIONS[variant],
            ...(typeof toast.color === 'string' && toast.color !== '' ? { color: toast.color } : {}),
            ...(actionOf(toast.action) ? { action: actionOf(toast.action) } : {}),
        };

        store.set({ items: [...store.get().items, entry] });

        if (entry.duration > 0) {
            timers.set(entry.id, setTimeout(() => dismiss(entry.id), entry.duration));
        }

        return entry.id;
    }

    function act(id) {
        const entry = store.get().items.find((item) => item.id === id);

        dismiss(id);
        entry?.action?.run();
    }

    function dismiss(id) {
        clearTimeout(timers.get(id));
        timers.delete(id);
        store.set({ items: store.get().items.filter((entry) => entry.id !== id) });
    }

    function clear() {
        timers.forEach((timer) => clearTimeout(timer));
        timers.clear();
        store.set({ items: [] });
    }

    const queue = { items: () => store.get().items, subscribe: store.subscribe, show, act, dismiss, clear };

    TOAST_VARIANTS.forEach((variant) => {
        queue[variant] = (message, title = '') => show({ variant, message, title });
    });

    return queue;
}
