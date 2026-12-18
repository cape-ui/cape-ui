import { itemKey } from './items.js';
import { steppedIndex, withLast } from './selection.js';

const TYPE_AHEAD_PAUSE = 800;

export function findByPrefix(items, typed) {
    return items.find((item) => item.name.toLowerCase().startsWith(typed)) ?? null;
}

export function createSelectionKeys(ctx) {
    const { store, elements } = ctx;

    let typed = '';
    let typedTimer = null;

    function scrollToKey(key) {
        elements.pane?.()?.querySelector(`[data-item-key="${key}"]`)?.scrollIntoView({ block: 'nearest' });
    }

    function gridColumns() {
        const tiles = Array.from(elements.pane?.()?.querySelectorAll('[data-item-key]') ?? []);

        return Math.max(1, tiles.filter((tile) => tile.offsetTop === tiles[0]?.offsetTop).length);
    }

    function moveSelection(key, extend) {
        const keys = ctx.items().map(itemKey);

        if (!keys.length) {
            return;
        }

        const vertical = key === 'ArrowUp' || key === 'ArrowDown';
        const mode = store.get().view.mode;

        if (mode === 'list' && !vertical) {
            expandWithArrow(key);

            return;
        }

        const direction = key === 'ArrowUp' || key === 'ArrowLeft' ? -1 : 1;
        const step = direction * (mode === 'grid' && vertical ? gridColumns() : 1);
        const nextKey = keys[steppedIndex(keys, store.get().selected, step)];
        const { anchorKey } = store.get();

        if (extend && anchorKey) {
            ctx.selectRange(anchorKey, nextKey);
            store.set({ selected: withLast(store.get().selected, nextKey) });
        } else {
            ctx.select([nextKey], nextKey);
        }

        scrollToKey(nextKey);
    }

    function expandWithArrow(key) {
        const chosen = ctx.selectedItems();
        const current = chosen.length === 1 ? chosen[0] : null;

        if (!current) {
            return;
        }

        if (key === 'ArrowRight' && current.type === 'folder') {
            ctx.expand(current);
        } else if (key === 'ArrowLeft' && current.type === 'folder' && store.get().expanded.has(current.id)) {
            ctx.collapse(current);
        } else if (key === 'ArrowLeft') {
            const parentKey = `folder-${ctx.rowByKey().get(itemKey(current))?.parentId}`;

            if (ctx.rowByKey().has(parentKey)) {
                ctx.select([parentKey], parentKey);
                scrollToKey(parentKey);
            }
        }
    }

    function jumpToName(character) {
        clearTimeout(typedTimer);
        typed += character.toLowerCase();
        typedTimer = setTimeout(() => (typed = ''), TYPE_AHEAD_PAUSE);

        const match = findByPrefix(ctx.items(), typed);

        if (match) {
            ctx.select([itemKey(match)], itemKey(match));
            scrollToKey(itemKey(match));
        }
    }

    return { scrollToKey, moveSelection, jumpToName, stopTypeAhead: () => clearTimeout(typedTimer) };
}
