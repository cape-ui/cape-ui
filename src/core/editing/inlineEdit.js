import { returnFocus } from '../behaviour/focusReturn.js';
import { createReactions } from '../state/reactions.js';
import { createStore, deferred } from '../state/store.js';

function isFilled(value) {
    return value !== null && value !== undefined && value !== '';
}

function isNumeric(type) {
    return type === 'decimal' || type === 'integer';
}

export function partValue(value, key) {
    return key ? (value?.[key] ?? null) : value;
}

/** Returns `undefined` for input the field refuses, so a bad value never reaches the server. */
export function parseEdit(raw, type) {
    const value = String(raw ?? '').trim();

    if (value === '') {
        return null;
    }

    if (!isNumeric(type)) {
        return value;
    }

    const number = Number(value.replace(',', '.'));

    if (Number.isNaN(number) || number < 0) {
        return undefined;
    }

    return type === 'integer' ? Math.round(number) : number;
}

export function displayEdit(settings) {
    const rendered = settings.parts
        .map((part) => partValue(settings.value, part.key))
        .filter(isFilled)
        .join(` ${settings.separator} `);

    return [settings.prefix, rendered, settings.suffix].filter(Boolean).join(' ');
}

/**
 * The behaviour of a value edited in place. `read` returns `value`, `parts`, `type`, `separator`,
 * `prefix`, `suffix`, `saving`, `error` and `autoStart`; `elements.box` is what holds the inputs,
 * `elements.pencil` the button that opens the editor.
 */
export function createInlineEdit({ read, emit, elements = {}, afterRender = deferred }) {
    const store = createStore({ editing: false, draft: {}, previous: undefined, refused: false });

    function current(key) {
        return partValue(read().value, key);
    }

    function isScalar() {
        const { parts } = read();

        return parts.length === 1 && !parts[0].key;
    }

    function view() {
        const settings = read();
        const state = store.get();

        return {
            ...state,
            scalar: isScalar(),
            multiline: settings.type === 'textarea',
            numeric: isNumeric(settings.type),
            filled: settings.parts.some((part) => isFilled(current(part.key))),
            display: displayEdit(settings),
            state: settings.saving ? 'saving' : (state.editing ? 'editing' : 'idle'),
        };
    }

    function focusField() {
        const field = elements.box?.()?.querySelector('input, textarea');

        field?.focus();

        return field;
    }

    function start() {
        const draft = { ...store.get().draft };

        for (const part of read().parts) {
            const value = current(part.key);

            draft[part.key] = value === null || value === undefined ? '' : String(value);
        }

        store.set({ draft, refused: false, editing: true });
        afterRender(() => focusField()?.select());
    }

    // The pencil is drawn again only once the editor is gone. An editor opened by its host leaves the focus to it.
    function leave() {
        store.set({ editing: false });

        if (!read().autoStart) {
            afterRender(() => returnFocus(elements.pencil?.()));
        }
    }

    function cancel() {
        leave();
        emit('cancel');
    }

    function parseDraft() {
        const next = {};

        for (const part of read().parts) {
            const value = parseEdit(store.get().draft[part.key], read().type);

            if (value === undefined) {
                return null;
            }

            next[part.key] = value;
        }

        return next;
    }

    function commit() {
        const { parts } = read();
        const next = parseDraft();

        if (next === null) {
            store.set({ refused: true });

            return;
        }

        store.set({ refused: false });

        if (parts.every((part) => next[part.key] === current(part.key))) {
            cancel();

            return;
        }

        store.set({ previous: isScalar() ? current('') : Object.fromEntries(parts.map((part) => [part.key, current(part.key)])) });
        emit('save', isScalar() ? next[''] : next);
    }

    function setDraft(key, value) {
        store.set({ draft: { ...store.get().draft, [key]: value } });
    }

    function clearRefusal() {
        store.set({ refused: false });
    }

    function savingChanged(isSaving, wasSaving) {
        if (!wasSaving || isSaving) {
            return;
        }

        if (read().error) {
            // The field was disabled while saving and lost the focus with it.
            afterRender(focusField);

            return;
        }

        leave();
    }

    const reactions = createReactions();

    reactions.onSetting(() => read().saving, savingChanged);

    function mount() {
        if (read().autoStart) {
            start();
        }
    }

    return { view, subscribe: store.subscribe, mount, destroy() {}, observed: reactions.observed, sync: reactions.sync, start, cancel, commit, setDraft, clearRefusal };
}
