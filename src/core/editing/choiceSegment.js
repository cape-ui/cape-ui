import { returnFocus } from '../behaviour/focusReturn.js';
import { adjacentTabbable, createMenuNavigation } from '../behaviour/menuNavigation.js';
import { createReactions } from '../state/reactions.js';
import { createStore, deferred } from '../state/store.js';
import { createFailedWrite } from './failedWrite.js';

/**
 * The behaviour of a value picked from a short list. `elements` returns the `trigger` around the
 * button that opens the list and the `menu` that holds the options.
 */
export function createChoiceSegment({ read, emit, elements = {}, afterRender = deferred }) {
    const store = createStore({ open: false });
    const navigation = createMenuNavigation(() => elements.menu?.() ?? null);
    const reactions = createReactions();
    const failed = createFailedWrite({ read, emit, store, reactions });

    function view() {
        const { options, modelValue } = read();

        return { open: store.get().open, selected: options.find((option) => option.value === modelValue) || null, error: failed.message() };
    }

    function control() {
        return elements.trigger?.()?.querySelector('button') ?? null;
    }

    function toggle() {
        if (store.get().open) {
            close();

            return;
        }

        store.set({ open: true });
        afterRender(() => navigation.focusChecked() || navigation.focusFirst());
    }

    function close() {
        returnFocus(control(), elements.menu?.());
        store.set({ open: false });
    }

    function menuKeydown(event) {
        if (event.key !== 'Tab') {
            navigation.onKeydown(event);

            return;
        }

        event.preventDefault();
        (adjacentTabbable(control(), event.shiftKey ? -1 : 1) ?? control())?.focus();
        close();
    }

    function pick(option) {
        close();

        // Picking the value that still holds settles the failed attempt, as the cross on its message does.
        if (option.value === read().modelValue) {
            failed.dismiss();

            return;
        }

        failed.renew();
        emit('save', option.value);
    }

    return { view, subscribe: store.subscribe, destroy: navigation.destroy, observed: reactions.observed, sync: reactions.sync, toggle, close, pick, menuKeydown, dismiss: failed.dismiss };
}
