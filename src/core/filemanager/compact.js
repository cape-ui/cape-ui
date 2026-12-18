import { itemKey } from './items.js';
import { toggleKey } from './selection.js';

export const COMPACT_WIDTH = 768;
export const HOLD_DELAY = 500;
const HOLD_TOLERANCE = 10;

export const isCompact = (width) => width < COMPACT_WIDTH;

/**
 * The trail of folders above the open one, for the line under the folder name: the volume and every folder
 * between it and the open folder. Empty at the top of a volume; in the trash, the volume alone.
 */
export function trailAbove(volumeName, path, inTrash) {
    if (inTrash) {
        return volumeName;
    }

    return path.length ? [volumeName, ...path.slice(0, -1).map((step) => step.name)].join(' › ') : '';
}

/**
 * The narrow form of the file manager: tap opens, holding a row starts selecting, and the menus become sheets.
 */
export function createCompact(ctx) {
    const { store } = ctx;

    let hold = null;
    let swallowClick = false;
    let pointerType = 'mouse';

    const compact = () => isCompact(store.get().windowWidth);
    const selecting = () => store.get().selecting && ctx.selectedItems().length > 0;

    function cancelHold() {
        if (hold) {
            clearTimeout(hold.timer);
            hold = null;
        }
    }

    function toggle(item) {
        const key = itemKey(item);

        store.set({ selected: toggleKey(store.get().selected, key), anchorKey: key });
        ctx.syncFileInUrl();
    }

    function held(item) {
        hold = null;
        swallowClick = true;

        if (selecting()) {
            toggle(item);

            return;
        }

        ctx.select([itemKey(item)], itemKey(item));
        store.set({ selecting: true, sheet: null });
    }

    function pressStart(event) {
        pointerType = event.pointerType || 'mouse';
        swallowClick = false;
        cancelHold();

        if (!compact() || event.button !== 0 || store.get().renamingKey || event.target.closest?.('button, input, a')) {
            return;
        }

        const row = ctx.rowByKey().get(event.target.closest?.('[data-item-key]')?.dataset.itemKey);

        if (row) {
            hold = { x: event.clientX, y: event.clientY, timer: setTimeout(() => held(row.item), HOLD_DELAY) };
        }
    }

    function pressMove(event) {
        if (hold && Math.hypot(event.clientX - hold.x, event.clientY - hold.y) > HOLD_TOLERANCE) {
            cancelHold();
        }
    }

    function pressClick(event) {
        if (swallowClick) {
            swallowClick = false;
            event.preventDefault();
            event.stopPropagation();
        }
    }

    function itemTap(item) {
        if (selecting()) {
            toggle(item);
        } else {
            ctx.openItem(item);
        }
    }

    function endSelecting() {
        store.set({ selecting: false });
        ctx.clearSelection();
    }

    function actOnSelection(action) {
        const chosen = ctx.selectedItems();
        const single = chosen.length === 1 && chosen[0].type === 'file' ? chosen[0] : null;

        if (action === 'download') {
            single ? ctx.downloadEach([single]) : ctx.downloadZip(chosen);
        } else if (action === 'moveTo') {
            ctx.startMove(chosen);
        } else if (action === 'copy') {
            ctx.copyToClipboard(chosen);
            endSelecting();
        } else if (action === 'trash') {
            ctx.remove(chosen);
        }
    }

    function goUp() {
        const { trashVolume } = store.get();

        if (trashVolume) {
            ctx.openFolder(null, null, trashVolume);
        } else {
            ctx.openEnclosing();
        }
    }

    function openSheet(sheet) {
        cancelHold();
        store.set({ sheet });
    }

    function goTo(folderId, volume) {
        store.set({ sheet: null });
        ctx.openFolder(folderId, null, volume);
    }

    function goToTrash(volume) {
        store.set({ sheet: null });
        ctx.openTrash(volume);
    }

    function runSheetEntry(entry) {
        store.set({ sheet: null });
        entry.action();
    }

    const stopEnding = store.subscribe((state) => {
        if (state.selecting && !ctx.selectedItems().length) {
            store.set({ selecting: false });
        }
    });

    return {
        isCompact: compact,
        isSelecting: selecting,
        touchPressed: () => compact() && pointerType !== 'mouse',
        pressStart,
        pressMove,
        pressEnd: cancelHold,
        pressClick,
        itemTap,
        endSelecting,
        actOnSelection,
        goUp,
        goTo,
        goToTrash,
        openItemSheet: (item) => openSheet({ kind: 'item', item, entries: ctx.sheetEntries(item) }),
        openOptions: () => openSheet({ kind: 'options', entries: ctx.optionEntries() }),
        openAdding: () => openSheet({ kind: 'add', entries: ctx.addingEntries() }),
        openPlaces: () => openSheet({ kind: 'places' }),
        openDetails: (item) => {
            ctx.select([itemKey(item)], itemKey(item));
            openSheet({ kind: 'details', item });
        },
        closeSheet: () => store.set({ sheet: null }),
        runSheetEntry,
        stopCompact: () => {
            cancelHold();
            stopEnding();
        },
    };
}
