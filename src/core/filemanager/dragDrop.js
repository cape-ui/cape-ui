import { carriesFiles, carriesItems, readDraggedItems, startItemsDrag } from './dragItems.js';
import { collectDroppedFiles, takeDroppedEntries } from './droppedFiles.js';
import { itemKey } from './items.js';

export function knownItems(payload, items) {
    const known = (type, id) => items.find((item) => item.type === type && item.id === id) ?? { type, id };

    return [...payload.folders.map((id) => known('folder', id)), ...payload.files.map((id) => known('file', id))];
}

export function createDragDrop(ctx) {
    const { store } = ctx;

    let filesDragDepth = 0;

    const draggedItems = (event) => knownItems(readDraggedItems(event), ctx.items());

    function itemDragStart(event, item) {
        if (!store.get().contents.canWrite) {
            event.preventDefault();

            return;
        }

        const key = itemKey(item);

        ctx.selectUnlessSelected(item);
        startItemsDrag(event, [item, ...ctx.selectedItems().filter((other) => itemKey(other) !== key)]);
    }

    async function moveDropped(event, folderId, volume) {
        const dragged = draggedItems(event);

        try {
            await ctx.moveTo(dragged, folderId, volume);
        } catch (error) {
            ctx.toast('danger', 'notMoved', {}, error);
        }
    }

    async function uploadDropped(event, folderId, volume) {
        const entries = takeDroppedEntries(event.dataTransfer);
        const files = Array.from(event.dataTransfer.files);

        ctx.upload(await collectDroppedFiles(entries, files), folderId, volume);
    }

    async function dropOn(event, folderId, volume = ctx.volumeOf(folderId)) {
        store.set({ filesOver: false });
        filesDragDepth = 0;

        if (!ctx.canWriteTo(volume)) {
            ctx.toast('warning', 'readOnly', { drive: ctx.volumeName(volume) });

            return;
        }

        if (carriesItems(event) && volume !== store.get().contents.volume) {
            ctx.toast('info', 'otherDrive');

            return;
        }

        if (carriesItems(event)) {
            await moveDropped(event, folderId, volume);
        } else if (carriesFiles(event)) {
            await uploadDropped(event, folderId, volume);
        }
    }

    function dropOnTab(event, index) {
        const tab = ctx.tabAt(index);

        dropOn(event, tab.folderId, tab.volume);
    }

    function dropOnTrash(event, volume) {
        if (!carriesItems(event) || volume !== store.get().contents.volume) {
            return;
        }

        ctx.remove(draggedItems(event));
    }

    function allowDrop(event) {
        if (carriesItems(event) || carriesFiles(event)) {
            event.preventDefault();
        }
    }

    const inTrash = () => Boolean(store.get().trashVolume);

    function paneDragEnter(event) {
        if (!inTrash() && carriesFiles(event)) {
            filesDragDepth++;
            store.set({ filesOver: true });
        }
    }

    function paneDragLeave(event) {
        if (!inTrash() && carriesFiles(event) && --filesDragDepth <= 0) {
            filesDragDepth = 0;
            store.set({ filesOver: false });
        }
    }

    function paneDragOver(event) {
        if (!inTrash() && carriesFiles(event)) {
            event.preventDefault();
            event.dataTransfer.dropEffect = 'copy';
        }
    }

    function paneDrop(event) {
        const { contents } = store.get();

        if (!inTrash() && carriesFiles(event)) {
            event.preventDefault();
            dropOn(event, contents.folderId, contents.volume);
        }
    }

    return { itemDragStart, dropOn, dropOnTab, dropOnTrash, allowDrop, paneDragEnter, paneDragLeave, paneDragOver, paneDrop };
}
