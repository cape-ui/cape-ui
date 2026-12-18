import { KEYS } from './shortcuts.js';

const DIVIDER = { divider: true };

/**
 * The lines of the context menus and of the sheets that replace them on a phone. Each is `{ name, action, count?, shortcut?, checked?, disabled? }`
 * or `{ divider: true }`; the wording and the glyph of a `name` belong to the layer that draws the menu.
 */
export function createMenus(ctx) {
    const { store } = ctx;

    const currentVolume = () => store.get().contents.volume;

    function pasteEntries(folderId, volume) {
        const count = store.get().clipboard?.items.length ?? 0;

        if (!count) {
            return [];
        }

        return [
            { name: 'paste', count, shortcut: KEYS.paste, disabled: !ctx.mayPasteInto(volume), action: () => ctx.paste(folderId, volume) },
            { name: 'moveHere', count, shortcut: KEYS.moveHere, disabled: !ctx.mayPasteInto(volume, { moving: true }), action: () => ctx.paste(folderId, volume, { moving: true }) },
        ];
    }

    function withPasteGroup(folderId, volume, entries) {
        const pasting = pasteEntries(folderId, volume);

        return pasting.length ? [...pasting, DIVIDER, ...entries] : entries;
    }

    function openingEntries(single, chosen, files) {
        const entries = [];

        if (single?.type === 'folder') {
            entries.push({ name: 'open', shortcut: KEYS.open, action: () => ctx.openItem(single) });
            entries.push({ name: 'openInTab', action: () => ctx.openTab({ volume: currentVolume(), folderId: single.id }) });
        } else if (single) {
            entries.push({ name: 'preview', shortcut: KEYS.quickLook, action: () => ctx.openItem(single) });
            entries.push({ name: 'download', action: () => ctx.downloadEach([single]) });
        }

        if (!single || single.type === 'folder') {
            entries.push({ name: 'downloadZip', action: () => ctx.downloadZip(chosen) });
        }

        if (!single && files.length) {
            entries.push({ name: 'downloadEach', count: files.length, action: () => ctx.downloadEach(files) });
        }

        return entries;
    }

    function writingEntries(single, chosen) {
        const entries = [DIVIDER];

        if (single) {
            entries.push({ name: 'rename', shortcut: KEYS.rename, action: () => ctx.startRename(single) });
        }

        entries.push({ name: 'moveTo', action: () => ctx.startMove(chosen) });
        entries.push({ name: 'newFolderWithItems', count: chosen.length, shortcut: KEYS.newFolderWithItems, action: () => ctx.createFolderWithItems(chosen) });
        entries.push(DIVIDER);
        entries.push({ name: 'trash', shortcut: KEYS.remove, action: () => ctx.remove(chosen) });

        return entries;
    }

    function itemEntries(chosen) {
        const single = chosen.length === 1 ? chosen[0] : null;
        const files = chosen.filter((item) => item.type === 'file');
        const entries = [
            ...openingEntries(single, chosen, files),
            DIVIDER,
            { name: 'copy', shortcut: KEYS.copy, action: () => ctx.copyToClipboard(chosen) },
            ...(store.get().contents.canWrite ? writingEntries(single, chosen) : []),
        ];

        return single?.type === 'folder' ? withPasteGroup(single.id, currentVolume(), entries) : entries;
    }

    function addingEntries() {
        return store.get().contents.canWrite
            ? [
                { name: 'newFolder', shortcut: KEYS.newFolder, action: () => ctx.createFolder() },
                { name: 'uploadFiles', shortcut: KEYS.upload, action: () => ctx.chooseUpload() },
                { name: 'uploadFolder', action: () => ctx.chooseFolderUpload() },
            ]
            : [];
    }

    function viewEntries() {
        const { view } = store.get();
        const sortEntry = (column) => ({ name: 'sort', column, checked: view.sortBy === column, action: () => ctx.sortBy(column) });

        return [
            { name: 'viewList', checked: view.mode === 'list', shortcut: KEYS.list, action: () => ctx.setMode('list') },
            { name: 'viewGrid', checked: view.mode === 'grid', shortcut: KEYS.grid, action: () => ctx.setMode('grid') },
            DIVIDER,
            sortEntry('name'),
            sortEntry('owner'),
            sortEntry('modified'),
            sortEntry('added'),
            sortEntry('size'),
        ];
    }

    function backgroundEntries() {
        const { contents } = store.get();

        return withPasteGroup(contents.folderId, contents.volume, [
            ...addingEntries(),
            { name: 'newTab', shortcut: KEYS.newTab, action: () => ctx.openTab() },
            DIVIDER,
            ...viewEntries(),
        ]);
    }

    function optionEntries() {
        const { contents } = store.get();

        return withPasteGroup(contents.folderId, contents.volume, viewEntries());
    }

    function sheetEntries(item) {
        const opening = item.type === 'folder'
            ? [
                { name: 'open', action: () => ctx.openItem(item) },
                { name: 'downloadZip', action: () => ctx.downloadZip([item]) },
            ]
            : [
                { name: 'preview', action: () => ctx.openItem(item) },
                { name: 'download', action: () => ctx.downloadEach([item]) },
            ];
        const copy = { name: 'copy', action: () => ctx.copyToClipboard([item]) };
        const entries = [
            ...opening,
            { name: 'details', action: () => ctx.openDetails(item) },
            DIVIDER,
            ...(store.get().contents.canWrite
                ? [
                    { name: 'rename', action: () => ctx.startRename(item) },
                    { name: 'moveTo', action: () => ctx.startMove([item]) },
                    copy,
                    DIVIDER,
                    { name: 'trash', action: () => ctx.remove([item]) },
                ]
                : [copy]),
        ];

        return item.type === 'folder' ? withPasteGroup(item.id, currentVolume(), entries) : entries;
    }

    function treeEntries(folder) {
        const item = { type: 'folder', id: folder.id, name: folder.name };
        const volume = ctx.volumeOf(folder.id);

        return withPasteGroup(folder.id, volume, [
            { name: 'open', action: () => ctx.openFolder(folder.id) },
            { name: 'openInTab', action: () => ctx.openTab({ volume, folderId: folder.id }) },
            { name: 'downloadZip', action: () => ctx.downloadZip([item]) },
            DIVIDER,
            { name: 'copy', action: () => ctx.copyToClipboard([item]) },
            ...(ctx.canWriteTo(volume)
                ? [
                    DIVIDER,
                    { name: 'rename', action: () => ctx.startTreeRename(folder.id) },
                    { name: 'moveTo', action: () => ctx.startMove([item]) },
                    DIVIDER,
                    { name: 'trash', action: () => ctx.remove([item]) },
                ]
                : []),
        ]);
    }

    function openAt(position, entries) {
        store.set({ menu: { position, entries } });
    }

    function itemContextMenu(event, item) {
        if (ctx.touchPressed()) {
            return;
        }

        ctx.selectUnlessSelected(item);
        openAt({ x: event.clientX, y: event.clientY }, itemEntries(ctx.selectedItems()));
    }

    function itemActions(event, item) {
        if (ctx.isCompact()) {
            ctx.openItemSheet(item);

            return;
        }

        ctx.selectUnlessSelected(item);

        const button = event.currentTarget.getBoundingClientRect();
        openAt({ x: button.right, y: button.bottom, alignRight: true }, itemEntries(ctx.selectedItems()));
    }

    function treeContextMenu(event, folder) {
        openAt({ x: event.clientX, y: event.clientY }, treeEntries(folder));
    }

    function backgroundContextMenu(event) {
        if (store.get().trashVolume || ctx.touchPressed()) {
            return;
        }

        ctx.clearSelection();
        openAt({ x: event.clientX, y: event.clientY }, backgroundEntries());
    }

    return { itemEntries, backgroundEntries, addingEntries, optionEntries, sheetEntries, treeEntries, itemContextMenu, itemActions, treeContextMenu, backgroundContextMenu, closeMenu: () => store.set({ menu: null }) };
}
