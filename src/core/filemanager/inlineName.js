import { createStore, deferred } from '../state/store.js';

export function selectionEnd(name, selectBaseName) {
    const dot = selectBaseName ? name.lastIndexOf('.') : -1;

    return dot > 0 ? dot : name.length;
}

export function nameToSave(draft, original) {
    const name = draft.trim();

    return !name || name === original ? null : name;
}

/**
 * A name edited in place. `read` returns `value`, `selectBaseName` and `draft`, the text a field
 * reopened after a refusal starts with; `emit` reports `save` with the
 * new name or `cancel`; `elements.input` is the text field.
 *
 * @param {{read: () => object, emit: (name: string, payload?: string) => void, elements?: {input?: () => HTMLInputElement|null}, afterRender?: (callback: () => void) => void}} host
 */
export function createInlineName({ read, emit, elements = {}, afterRender = deferred }) {
    const store = createStore({ draft: read().draft || read().value });
    let finished = false;

    function mount() {
        afterRender(() => {
            const input = elements.input();

            input.focus();
            input.setSelectionRange(0, selectionEnd(store.get().draft, read().selectBaseName));
        });
    }

    function save() {
        if (finished) {
            return;
        }

        finished = true;
        const name = nameToSave(store.get().draft, read().value);

        if (name === null) {
            emit('cancel');
        } else {
            emit('save', name);
        }
    }

    function cancel() {
        finished = true;
        emit('cancel');
    }

    return { view: () => store.get(), subscribe: store.subscribe, mount, destroy: () => {}, save, cancel, setDraft: (draft) => store.set({ draft }) };
}
