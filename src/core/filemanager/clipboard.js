import { toPayload } from './items.js';

export function clipboardOf(volume, items) {
    return { volume, items: items.map(({ type, id, name }) => ({ type, id, name })) };
}

export function mayPaste(clipboard, volume, { moving = false, canWriteTo, mayTransfer }) {
    if (!clipboard || !canWriteTo(volume) || (moving && !canWriteTo(clipboard.volume))) {
        return false;
    }

    return clipboard.volume === volume || mayTransfer;
}

export function pastePayload(clipboard, folderId, volume, moving) {
    const payload = { ...toPayload(clipboard.items), target_volume: volume, target_id: folderId };

    if (moving) {
        payload.folders = payload.folders.filter((id) => id !== folderId);
    }

    return payload;
}

export function createClipboard(ctx) {
    const { store, read, http } = ctx;

    function copyToClipboard(chosen) {
        if (!chosen.length) {
            return;
        }

        store.set({ clipboard: clipboardOf(store.get().contents.volume, chosen) });
        ctx.toast('info', 'copied', { count: chosen.length, name: chosen[0].name });
    }

    function mayPasteInto(volume, { moving = false } = {}) {
        return mayPaste(store.get().clipboard, volume, { moving, canWriteTo: ctx.canWriteTo, mayTransfer: read().mayTransfer });
    }

    async function pasteMoving(source, folderId, volume) {
        const { data } = await http.send(read().endpoints.itemsMove, 'PUT', pastePayload(source, folderId, volume, true));

        store.set({ clipboard: null });
        ctx.offerMoveUndo(source.items, data.data.origins, folderId, volume);
    }

    async function pasteCopy(source, folderId, volume) {
        const { data } = await http.send(read().endpoints.itemsCopy, 'POST', pastePayload(source, folderId, volume, false));

        ctx.offerUndo(
            { code: 'copied', params: { ...ctx.countOf(source.items), place: ctx.placeName(folderId, volume) } },
            () => http.send(read().endpoints.itemsDestroy, 'DELETE', data.data.copies),
        );
    }

    async function paste(folderId, volume, { moving = false } = {}) {
        const source = store.get().clipboard;

        if (!mayPasteInto(volume, { moving })) {
            return;
        }

        try {
            if (!(await ctx.confirmCloudCost(moving ? 'move' : 'copy', source.items, volume, folderId))) {
                return;
            }

            await (moving ? pasteMoving(source, folderId, volume) : pasteCopy(source, folderId, volume));
            await ctx.refresh();
        } catch (error) {
            ctx.toast('danger', moving ? 'notMoved' : 'notCopied', {}, error);
        }
    }

    return { copyToClipboard, mayPasteInto, paste };
}
