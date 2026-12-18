import { firstError } from './errors.js';
import { itemKey, toPayload, withId } from './items.js';

export function sharedParent(chosen, rowByKey, fallbackId) {
    const parents = new Set(chosen.map((item) => rowByKey.get(itemKey(item))?.parentId ?? fallbackId));

    return parents.size === 1 ? [...parents][0] : fallbackId;
}

export function renameUrl(endpoints, item) {
    return item.type === 'folder' ? withId(endpoints.foldersRename, item.id) : withId(endpoints.filesUpdate, item.id);
}

export function createNaming(ctx) {
    const { store, read, http, elements, afterRender } = ctx;

    const focusPane = () => elements.pane?.()?.focus({ preventScroll: true });
    const untouched = { renameError: null, renameDraft: '' };

    function nameNewFolder(key) {
        ctx.select([key], key);
        store.set({ ...untouched, renamingKey: key });

        return new Promise((resolve) => afterRender(resolve)).then(() => ctx.scrollToKey(key));
    }

    async function createFolder() {
        const { contents } = store.get();

        try {
            const { data } = await http.send(read().endpoints.foldersStore, 'POST', { volume: contents.volume, parent_id: contents.folderId });
            await ctx.refresh();
            await nameNewFolder(`folder-${data.data.folder.id}`);
        } catch (error) {
            ctx.toast('danger', 'folderNotCreated', {}, error);
        }
    }

    async function createFolderWithItems(chosen) {
        if (!chosen.length) {
            return;
        }

        const { contents } = store.get();
        const parentId = sharedParent(chosen, ctx.rowByKey(), contents.folderId);

        try {
            const { data } = await http.send(read().endpoints.foldersStoreWithItems, 'POST', { ...toPayload(chosen), volume: contents.volume, parent_id: parentId });
            const key = `folder-${data.data.folder.id}`;
            ctx.setQuery('');

            if (parentId === store.get().contents.folderId || store.get().expanded.has(parentId)) {
                await ctx.refresh();
            } else {
                await Promise.all([ctx.openFolder(parentId, key), ctx.loadTree()]);
            }

            await nameNewFolder(key);
        } catch (error) {
            ctx.toast('danger', 'folderNotCreated', {}, error);
        }
    }

    function startRename(item) {
        store.set({ ...untouched, renamingKey: itemKey(item) });
    }

    async function saveRename(item, name, reopen = () => store.set({ renamingKey: itemKey(item) })) {
        store.set({ ...untouched, renamingKey: null });
        focusPane();

        try {
            if (item.type === 'folder' && !(await ctx.confirmCloudCost('rename', [item]))) {
                return;
            }

            const url = renameUrl(read().endpoints, item);
            const previousName = item.name;
            await http.send(url, 'PUT', { name });

            if (name.trim() !== previousName) {
                ctx.offerUndo({ code: 'renamed', params: { name: name.trim() } }, () => http.send(url, 'PUT', { name: previousName }));
            }

            store.set({ infoVersion: store.get().infoVersion + 1 });
            await ctx.refresh();
        } catch (error) {
            store.set({ renameDraft: name, renameError: { name: item.name, detail: firstError(error, null) } });
            reopen();
        }
    }

    function cancelRename() {
        store.set({ ...untouched, renamingKey: null });
        focusPane();
    }

    function saveTreeRename(folder, name) {
        store.set({ treeRenamingId: null });
        saveRename({ type: 'folder', id: folder.id, name: folder.name }, name, () => store.set({ treeRenamingId: folder.id }));
    }

    return {
        createFolder,
        createFolderWithItems,
        startRename,
        saveRename,
        cancelRename,
        saveTreeRename,
        startTreeRename: (folderId) => store.set({ ...untouched, treeRenamingId: folderId }),
        cancelTreeRename: () => store.set({ ...untouched, treeRenamingId: null }),
    };
}
