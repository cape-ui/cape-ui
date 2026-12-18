import { createStore, deferred } from '../state/store.js';

export function isSharedProfile(active) {
    return Boolean(active && active.owned === false);
}

export function canSaveProfile({ active, changed, dirty }) {
    return active ? isSharedProfile(active) || changed : dirty;
}

/**
 * The behaviour of the saved-views menu, free of any framework: whether it is open and the
 * step in which a view is named, for saving or renaming.
 *
 * `read` returns the current settings: `active`, `changed` and `dirty`. `emit` reports
 * `apply`, `save` and `rename`. `elements.nameInput` returns the field a name is typed into.
 *
 * @param {{read: () => object, emit: (name: string, payload: any) => void, elements?: {nameInput?: () => {focus: () => void}|null}, afterRender?: (callback: () => void) => void}} host
 */
export function createViewProfileMenu({ read, emit, elements = {}, afterRender = deferred }) {
    const store = createStore({ open: false, naming: false, renaming: false, draft: '' });

    function view() {
        const settings = read();

        return { ...store.get(), shared: isSharedProfile(settings.active), canSave: canSaveProfile(settings) };
    }

    function setOpen(open) {
        if (open !== store.get().open) {
            store.set({ open, naming: false });
        }
    }

    function close() {
        store.set({ open: false, naming: false });
    }

    function setDraft(draft) {
        store.set({ draft });
    }

    function startNaming(seed, renaming) {
        store.set({ renaming, draft: seed, naming: true });
        afterRender(() => elements.nameInput?.()?.focus());
    }

    function confirmName() {
        const { draft, renaming } = store.get();
        const name = draft.trim();

        if (name === '') {
            return;
        }

        emit(renaming ? 'rename' : 'save', name);
        close();
    }

    function askRename() {
        startNaming(read().active?.name || '', true);
    }

    function askSave() {
        startNaming('', false);
    }

    function pick(profile) {
        emit('apply', profile);
        close();
    }

    return { view, subscribe: store.subscribe, setOpen, close, setDraft, confirmName, askRename, askSave, pick };
}
