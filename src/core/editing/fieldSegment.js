import { copyText } from '../behaviour/clipboard.js';
import { returnFocus } from '../behaviour/focusReturn.js';
import { createReactions } from '../state/reactions.js';
import { createStore } from '../state/store.js';
import { createFailedWrite } from './failedWrite.js';

const COPIED_FOR = 1200;

export function createFieldSegment({ read, emit, elements = {}, copy = copyText }) {
    const store = createStore({ copied: false });
    const reactions = createReactions();
    const failed = createFailedWrite({ read, emit, store, reactions });

    let copyTimer = null;

    function view() {
        const { value, copy: copies, interactive } = read();
        const filled = value !== null && value !== '';

        return { copied: store.get().copied, filled, error: failed.message(), clickable: Boolean(interactive || (copies && filled)) };
    }

    // The cross goes with the message, so the focus it held moves on to the value.
    function dismiss() {
        const control = elements.control?.();

        returnFocus(control, control?.parentElement);
        failed.dismiss();
    }

    // Only a copying segment swallows the click; otherwise it has to reach the editor wrapper.
    function click(event) {
        const text = String(read().value ?? '').trim();

        if (!read().copy || text === '') {
            return;
        }

        event?.stopPropagation();
        Promise.resolve(copy(text)).then(showCopied, () => {});
    }

    function showCopied(done) {
        if (!done) {
            return;
        }

        store.set({ copied: true });
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => store.set({ copied: false }), COPIED_FOR);
    }

    function destroy() {
        clearTimeout(copyTimer);
    }

    return { view, subscribe: store.subscribe, destroy, observed: reactions.observed, sync: reactions.sync, click, dismiss };
}
