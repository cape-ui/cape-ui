import { createReactions } from '../state/reactions.js';

const VISIBLE_FOR = 8000;

/**
 * How long the offer to undo stays: a while, and for as long as the pointer rests on it.
 * `read` returns `notice`; `emit('close')` asks for the bar to be taken away.
 *
 * @param {{read: () => object, emit: (name: string) => void}} host
 */
export function createUndoBar({ read, emit }) {
    let hovered = false;
    let timer = null;

    function schedule() {
        clearTimeout(timer);

        if (read().notice && !hovered) {
            timer = setTimeout(() => emit('close'), VISIBLE_FOR);
        }
    }

    function setHovered(value) {
        if (value !== hovered) {
            hovered = value;
            schedule();
        }
    }

    const reactions = createReactions();

    // A bar taken away under the pointer reports no leave, so every notice starts unhovered.
    reactions.onSetting(() => read().notice?.id, () => {
        hovered = false;
        schedule();
    });

    return { view: () => ({}), subscribe: () => () => {}, destroy: () => clearTimeout(timer), observed: reactions.observed, sync: reactions.sync, setHovered };
}
