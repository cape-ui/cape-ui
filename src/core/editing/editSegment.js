import { returnFocus } from '../behaviour/focusReturn.js';
import { createReactions } from '../state/reactions.js';
import { createStore } from '../state/store.js';
import { createFailedWrite } from './failedWrite.js';

/**
 * The behaviour of a value edited in a small panel. `elements` returns the `trigger` around the
 * button that opens the panel and the `editor` inside it.
 */
export function createEditSegment({ read, emit, elements = {} }) {
    const store = createStore({ open: false });
    const reactions = createReactions();
    const failed = createFailedWrite({ read, emit, store, reactions });

    function view() {
        return { open: store.get().open, error: failed.message() };
    }

    function open() {
        store.set({ open: true });
    }

    // A message seen in the editor is settled once the editor is left; one that arrives later stands in place of the value.
    function close() {
        if (!store.get().open) {
            return;
        }

        returnFocus(elements.trigger?.()?.querySelector('button'), elements.editor?.());
        store.set({ open: false });
        failed.dismiss();
    }

    function toggle() {
        if (store.get().open) {
            close();
        } else {
            open();
        }
    }

    function save(value) {
        failed.renew();
        emit('save', value);
    }

    // A finished write closes the editor; a rejected one keeps it open with the message.
    function savingChanged(isSaving, wasSaving) {
        if (wasSaving && !isSaving && !read().error) {
            close();
        }
    }

    reactions.onSetting(() => read().saving, savingChanged);

    return { view, subscribe: store.subscribe, destroy() {}, observed: reactions.observed, sync: reactions.sync, toggle, close, save, dismiss: failed.dismiss };
}
