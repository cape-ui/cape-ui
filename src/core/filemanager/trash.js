import { createReactions } from '../state/reactions.js';
import { createStore } from '../state/store.js';
import { firstError } from './errors.js';
import { itemKey, toPayload } from './items.js';
import { rangeBetween, toggleKey } from './selection.js';
import { hasMod, isTyping } from './shortcuts.js';

export function menuPosition(event, alignRight) {
    if (!alignRight) {
        return { x: event.clientX, y: event.clientY };
    }

    const button = event.currentTarget.getBoundingClientRect();

    return { x: button.right, y: button.bottom, alignRight: true };
}

/**
 * The trash of one volume: its entries, what is selected and what is done with it.
 *
 * `read` returns `volume` and `endpoints`. `emit` reports `count` with the number of entries, `restored`
 * once something was put back and `toast` with `{ level, code, params, detail }`. `ask(code, params)`
 * resolves to whether the person agreed.
 *
 * @param {{read: () => object, emit: (name: string, payload?: unknown) => void, http: {get: Function, send: Function}, ask: (code: string, params: object) => Promise<boolean>}} host
 */
export function createTrash({ read, emit, http, ask }) {
    const store = createStore({ entries: [], retentionDays: null, loading: true, failed: false, busy: false, selected: new Set(), anchorKey: null, menu: null, sheet: null });

    const chosen = () => store.get().entries.filter((entry) => store.get().selected.has(itemKey(entry)));
    const toast = (level, code, params = {}, error = null) => emit('toast', { level, code, params, detail: error ? firstError(error, null) : null });

    async function load() {
        store.set({ loading: true, failed: false });

        try {
            const { data } = await http.get(read().endpoints.trash, { params: { volume: read().volume } });
            const entries = data.data.entries;

            store.set({ entries, retentionDays: data.data.retentionDays });
            emit('count', entries.length);
            store.set({ selected: new Set([...store.get().selected].filter((key) => entries.some((entry) => itemKey(entry) === key))) });
        } catch {
            store.set({ failed: true });
        } finally {
            store.set({ loading: false });
        }
    }

    function volumeChanged() {
        store.set({ selected: new Set() });
        load();
    }

    function rowClick(event, entry) {
        const key = itemKey(entry);
        const { selected, anchorKey, entries } = store.get();

        if (event.shiftKey && anchorKey) {
            store.set({ selected: new Set(rangeBetween(entries.map(itemKey), anchorKey, key)) });

            return;
        }

        store.set({ selected: hasMod(event) ? toggleKey(selected, key) : new Set([key]), anchorKey: key });
    }

    function openMenu(event, entry, alignRight = false) {
        if (!store.get().selected.has(itemKey(entry))) {
            store.set({ selected: new Set([itemKey(entry)]), anchorKey: itemKey(entry) });
        }

        const count = chosen().length;

        store.set({
            menu: {
                position: menuPosition(event, alignRight),
                entries: [
                    { name: 'restore', count, action: () => restore(chosen()) },
                    { divider: true },
                    { name: 'purge', count, action: () => purge(chosen()) },
                ],
            },
        });
    }

    function openSheet(entry) {
        store.set({
            sheet: {
                entry,
                entries: [
                    { name: 'restore', count: 1, action: () => restore([entry]) },
                    { divider: true },
                    { name: 'purge', count: 1, action: () => purge([entry]) },
                ],
            },
        });
    }

    function runSheetEntry(entry) {
        store.set({ sheet: null });
        entry.action();
    }

    async function restore(items) {
        if (!items.length || store.get().busy) {
            return;
        }

        store.set({ busy: true });

        try {
            await http.send(read().endpoints.trashRestore, 'POST', toPayload(items));
            toast('success', 'restored', { count: items.length });
            store.set({ selected: new Set() });
            emit('restored');
            await load();
        } catch (error) {
            toast('danger', 'notRestored', {}, error);
        } finally {
            store.set({ busy: false });
        }
    }

    async function purge(items) {
        if (!items.length || store.get().busy) {
            return;
        }

        if (!(await ask('purge', { count: items.length, name: items[0].name }))) {
            return;
        }

        await runPurge(() => http.send(read().endpoints.trashPurge, 'DELETE', toPayload(items)));
    }

    async function emptyTrash() {
        if (await ask('empty', { count: store.get().entries.length })) {
            await runPurge(() => http.send(`${read().endpoints.trashEmpty}?volume=${encodeURIComponent(read().volume)}`, 'DELETE'));
        }
    }

    async function runPurge(request) {
        store.set({ busy: true });

        try {
            await request();
            toast('success', 'purged');
            store.set({ selected: new Set() });
            await load();
        } catch (error) {
            toast('danger', 'notPurged', {}, error);
        } finally {
            store.set({ busy: false });
        }
    }

    function keydown(event) {
        if (store.get().menu || store.get().sheet || isTyping(event) || document.querySelector('[role="dialog"]')) {
            return;
        }

        if ((hasMod(event) && event.key === 'Backspace') || event.key === 'Delete') {
            event.preventDefault();
            purge(chosen());
        } else if (hasMod(event) && event.key.toLowerCase() === 'a') {
            event.preventDefault();
            store.set({ selected: new Set(store.get().entries.map(itemKey)) });
        } else if (event.key === 'Escape') {
            store.set({ selected: new Set() });
        }
    }

    const reactions = createReactions();

    reactions.onSetting(() => read().volume, volumeChanged, { immediate: true });

    function mount() {
        window.addEventListener('keydown', keydown);
    }

    function destroy() {
        if (typeof window !== 'undefined') {
            window.removeEventListener('keydown', keydown);
        }
    }

    return {
        view: () => store.get(),
        subscribe: store.subscribe,
        mount,
        destroy,
        observed: reactions.observed,
        sync: reactions.sync,
        load,
        rowClick,
        openMenu,
        openSheet,
        runSheetEntry,
        closeSheet: () => store.set({ sheet: null }),
        restore,
        purge,
        emptyTrash,
        keydown,
        clearSelection: () => store.set({ selected: new Set() }),
        closeMenu: () => store.set({ menu: null }),
    };
}
