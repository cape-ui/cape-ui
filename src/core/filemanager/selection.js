import { itemKey } from './items.js';
import { hasMod } from './shortcuts.js';

export function toggleKey(selected, key) {
    const next = new Set(selected);
    next.has(key) ? next.delete(key) : next.add(key);

    return next;
}

export function rangeBetween(keys, fromKey, toKey) {
    const [start, end] = [keys.indexOf(fromKey), keys.indexOf(toKey)].sort((a, b) => a - b);

    return keys.slice(start, end + 1);
}

export function withLast(selected, key) {
    return new Set([...[...selected].filter((selectedKey) => selectedKey !== key), key]);
}

export function steppedIndex(keys, selected, step) {
    const current = keys.indexOf([...selected].at(-1));

    return current === -1 ? (step > 0 ? 0 : keys.length - 1) : Math.min(keys.length - 1, Math.max(0, current + step));
}

export function createSelection(ctx) {
    const { store, elements } = ctx;

    function select(keys, anchor = null) {
        store.set({ selected: new Set(keys), anchorKey: anchor });
        ctx.syncFileInUrl();
    }

    function selectRange(fromKey, toKey) {
        store.set({ selected: new Set(rangeBetween(ctx.items().map(itemKey), fromKey, toKey)) });
        ctx.syncFileInUrl();
    }

    function clearSelection() {
        select([]);
    }

    function selectAll() {
        const items = ctx.items();

        select(items.map(itemKey), items[0] ? itemKey(items[0]) : null);
    }

    function itemClick(event, item) {
        if (ctx.isCompact()) {
            ctx.itemTap(item);

            return;
        }

        const key = itemKey(item);
        const { selected, anchorKey } = store.get();

        elements.pane?.()?.focus({ preventScroll: true });

        if (hasMod(event)) {
            store.set({ selected: toggleKey(selected, key), anchorKey: key });
            ctx.syncFileInUrl();
        } else if (event.shiftKey && anchorKey) {
            selectRange(anchorKey, key);
        } else {
            select([key], key);
        }
    }

    function selectUnlessSelected(item) {
        const key = itemKey(item);

        if (!store.get().selected.has(key)) {
            select([key], key);
        }
    }

    return { select, selectRange, clearSelection, selectAll, itemClick, selectUnlessSelected };
}
