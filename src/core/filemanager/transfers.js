import { firstError } from './errors.js';
import { toPayload } from './items.js';
import { moveBack } from './undo.js';

const COST_NOTICE_FILES = 2;
const COST_NOTICE_BYTES = 50 * 1024 * 1024;

export function isCostly(estimate) {
    return Boolean(estimate.remote) && !(estimate.files < COST_NOTICE_FILES && estimate.bytes < COST_NOTICE_BYTES);
}

export function movePayload(items, targetId) {
    const payload = toPayload(items);
    payload.folders = payload.folders.filter((id) => id !== targetId);

    return payload;
}

export function placeAfterRemoval(path, removedItems) {
    const removedFolders = new Set(removedItems.filter((item) => item.type === 'folder').map((item) => item.id));
    const removedStep = path.findIndex((step) => removedFolders.has(step.id));

    return removedStep === -1 ? undefined : (path[removedStep - 1]?.id ?? null);
}

export function createTransfers(ctx) {
    const { store, read, http } = ctx;

    async function confirmCloudCost(action, items, targetVolume = null, targetId = null) {
        const { data } = await http.send(read().endpoints.itemsEstimate, 'POST', { ...toPayload(items), action, target_volume: targetVolume, target_id: targetId });
        const estimate = data.data;

        if (!isCostly(estimate)) {
            return true;
        }

        return ctx.ask('cloudCost', { count: estimate.files, bytes: estimate.bytes });
    }

    function offerMoveUndo(movedItems, origins, targetId, targetVolume) {
        ctx.offerUndo(
            { code: 'moved', params: { ...ctx.countOf(movedItems), place: ctx.placeName(targetId, targetVolume) } },
            () => moveBack(http, read().endpoints.itemsMove, origins),
        );
    }

    async function moveTo(movedItems, targetId, targetVolume = ctx.volumeOf(targetId)) {
        const payload = movePayload(movedItems, targetId);

        if (!payload.folders.length && !payload.files.length) {
            return;
        }

        if (!(await confirmCloudCost('move', movedItems, targetVolume, targetId))) {
            return;
        }

        const { data } = await http.send(read().endpoints.itemsMove, 'PUT', { ...payload, target_volume: targetVolume, target_id: targetId });
        ctx.clearSelection();
        offerMoveUndo(movedItems, data.data.origins, targetId, targetVolume);
        await ctx.refresh();
    }

    function startMove(movedItems) {
        store.set({ moveError: null, moving: movedItems });
    }

    function closeMove() {
        store.set({ moving: [] });
    }

    async function submitMove({ volume, folderId }) {
        store.set({ busy: true, moveError: null });

        try {
            await moveTo(store.get().moving, folderId, volume);
            store.set({ moving: [] });
        } catch (error) {
            store.set({ moveError: { detail: firstError(error, null) } });
        } finally {
            store.set({ busy: false });
        }
    }

    async function leaveRemovedPlace(parentId) {
        ctx.openFolder(parentId, null, store.get().contents.volume);
        await ctx.loadTree();
    }

    async function remove(removedItems) {
        if (!removedItems.length) {
            return;
        }

        try {
            await http.send(read().endpoints.itemsDestroy, 'DELETE', toPayload(removedItems));
            store.set({ quickLookOpen: false });
            ctx.clearSelection();
            ctx.offerUndo(
                { code: 'trashed', params: ctx.countOf(removedItems) },
                () => http.send(read().endpoints.trashRestore, 'POST', toPayload(removedItems)),
            );

            const parentId = placeAfterRemoval(store.get().contents.path, removedItems);

            await (parentId === undefined ? ctx.refresh() : leaveRemovedPlace(parentId));
        } catch (error) {
            ctx.toast('danger', 'notTrashed', {}, error);
        }
    }

    return { confirmCloudCost, offerMoveUndo, moveTo, startMove, closeMove, submitMove, remove };
}
