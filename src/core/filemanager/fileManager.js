import { memo } from '../state/memo.js';
import { createStore, deferred } from '../state/store.js';
import { createClipboard } from './clipboard.js';
import { createCompact, isCompact, trailAbove } from './compact.js';
import { downloadEach, downloadZip } from './downloads.js';
import { createDragDrop } from './dragDrop.js';
import { firstError } from './errors.js';
import { createFolderCache } from './folderCache.js';
import { allFoldersOf, itemKey, totalSize } from './items.js';
import { createListing, folderRows, isSearching, searchRows } from './listing.js';
import { createMarquee } from './marquee.js';
import { createMenus } from './menus.js';
import { createNaming } from './naming.js';
import { createNavigation } from './navigation.js';
import { createPanes, startingHeight, startingWidth } from './panes.js';
import { createPreviewPrefetch } from './previewPrefetch.js';
import { createSearch } from './search.js';
import { createSelection } from './selection.js';
import { createSelectionKeys } from './selectionKeys.js';
import { createShortcuts } from './shortcuts.js';
import { createTabs } from './tabs.js';
import { createTransfers } from './transfers.js';
import { createUndo } from './undo.js';
import { createUploads } from './uploads.js';

function initialState(settings, hydrating) {
    const { contents, volumes } = settings.initial;
    const { preferences } = settings;

    return {
        contents,
        volumes,
        view: { ...contents.view },
        clipboard: null,
        trashVolume: null,
        trashCount: 0,
        loading: false,
        uploading: false,
        uploadProgress: null,
        query: '',
        searchResults: null,
        selected: new Set(),
        anchorKey: null,
        renamingKey: null,
        renameError: null,
        renameDraft: '',
        treeRenamingId: null,
        quickLookOpen: false,
        helpOpen: false,
        menu: null,
        sheet: null,
        selecting: false,
        moving: [],
        moveError: null,
        busy: false,
        filesOver: false,
        windowHeight: startingHeight(settings.embedded),
        windowWidth: startingWidth(hydrating),
        infoWidth: preferences.infoWidth,
        infoOpen: preferences.infoOpen !== false,
        treeWidth: preferences.treeWidth,
        infoVersion: 0,
        expanded: new Set(),
        children: new Map(),
        canGoBack: false,
        canGoForward: false,
        undoAnchor: 0,
    };
}

const NONE_EXPANDED = new Set();

function createDerived(store) {
    const allFolders = memo(allFoldersOf);
    const rows = memo((contents, searchResults, query, sortBy, sortDirection, mode, expanded, children) => {
        const order = { query, sortBy, sortDirection };

        return isSearching(query, searchResults) ? searchRows(searchResults, order) : folderRows({ contents, mode, expanded, children }, order);
    });
    const items = memo((list) => list.map((row) => row.item));
    const rowByKey = memo((list) => new Map(list.map((row) => [itemKey(row.item), row])));
    const selectedItems = memo((list, selected) => list.filter((item) => selected.has(itemKey(item))));

    function currentRows() {
        const { contents, searchResults, query, view, expanded, children, windowWidth } = store.get();

        return rows(contents, searchResults, query, view.sortBy, view.sortDirection, view.mode, isCompact(windowWidth) ? NONE_EXPANDED : expanded, children);
    }

    function currentSelectedItems() {
        return selectedItems(items(currentRows()), store.get().selected);
    }

    function singleFile() {
        const chosen = currentSelectedItems();

        return chosen.length === 1 && chosen[0].type === 'file' ? chosen[0] : null;
    }

    return {
        allFolders: () => allFolders(store.get().volumes),
        rows: currentRows,
        items: () => items(currentRows()),
        rowByKey: () => rowByKey(currentRows()),
        selectedItems: currentSelectedItems,
        singleFile,
    };
}

function createPlaces(ctx) {
    const { store } = ctx;

    const volume = (key) => store.get().volumes.find((candidate) => candidate.key === key);
    const folder = (folderId) => ctx.allFolders().find((candidate) => candidate.id === folderId);
    const volumeName = (key) => volume(key)?.name ?? key;

    return {
        volumeName,
        volumeOf: (folderId) => (folderId ? (folder(folderId)?.volume ?? store.get().contents.volume) : store.get().contents.volume),
        canWriteTo: (key) => volume(key)?.canWrite ?? false,
        placeName: (folderId, key) => (folderId ? (folder(folderId)?.name ?? '…') : volumeName(key)),
        countOf: (items) => ({ count: items.length, name: items[0]?.name }),
    };
}

/**
 * The behaviour of the file manager, free of any framework.
 *
 * `read` returns the current settings: `pageUrl`, `endpoints`, `initial`, `preferences`, `paneWidths`,
 * `mayTransfer` and `embedded`. `http` is the request client of the application (`get` and `send`).
 * `emit('toast', { level, code, params, detail })` reports what the person should be told; `detail` is the
 * server's own message when it sent one. `ask(code, params)` resolves to whether the person agreed.
 * `elements` returns the rendered `root`, `pane`, `search`, `fileInput` and `folderInput`. `hydrating` says
 * that the markup was drawn on a server and is being taken over.
 *
 * @param {{read: () => object, emit: (name: string, payload: object) => void, http: {get: Function, send: Function}, ask: (code: string, params: object) => Promise<boolean>, elements?: Record<string, () => any>, afterRender?: (callback: () => void) => void, hydrating?: boolean}} host
 */
export function createFileManager({ read, emit, http, ask, elements = {}, afterRender = deferred, hydrating = false }) {
    const store = createStore(initialState(read(), hydrating));
    const cache = createFolderCache({ http, url: () => read().endpoints.contents });
    const previews = createPreviewPrefetch();
    const ctx = { store, read, http, ask, elements, afterRender, cache };

    // Embedded, the pointer resting on the manager is what says its shortcuts are meant.
    let workedIn = false;
    let previewed = null;
    let previewCheck = false;

    ctx.toast = (level, code, params = {}, error = null) => emit('toast', { level, code, params, detail: error ? firstError(error, null) : null });
    ctx.isWorkedIn = () => workedIn;
    ctx.downloadEach = downloadEach;
    ctx.downloadZip = (items) => downloadZip(read().endpoints.itemsZip, items);

    Object.assign(ctx, createDerived(store));
    Object.assign(ctx, createPlaces(ctx));

    const tabs = createTabs({
        saved: read().preferences.tabs,
        activeIndex: read().preferences.activeTab,
        start: { volume: read().initial.contents.volume, folderId: read().initial.contents.folderId },
        save: (payload) => http.send(read().endpoints.preferences, 'PUT', payload),
        here: () => ({ volume: store.get().contents.volume, folderId: store.get().contents.folderId }),
        open: ({ folderId, volume }) => ctx.openFolder(folderId, null, volume),
    });

    const undo = createUndo({
        onUndo: async () => {
            ctx.toast('success', 'undone');
            store.set({ infoVersion: store.get().infoVersion + 1 });
            await ctx.refresh();
        },
        onFailure: (error) => ctx.toast('danger', 'notUndone', {}, error),
    });

    const marquee = createMarquee({
        pane: () => elements.pane?.() ?? null,
        canStart: () => !store.get().trashVolume && !store.get().renamingKey && !store.get().loading && !ctx.isCompact(),
        currentKeys: () => [...store.get().selected],
        onChange: (keys, anchor) => ctx.select(keys, anchor ?? store.get().anchorKey),
    });

    ctx.rememberActiveTab = tabs.rememberActiveTab;
    ctx.openTab = tabs.openTab;
    ctx.closeTab = tabs.closeTab;
    ctx.activeTab = () => tabs.store.get().active;
    ctx.tabAt = (index) => tabs.store.get().tabs[index];
    ctx.undoLast = undo.undoLast;
    ctx.offerUndo = (message, step) => {
        const pane = elements.pane?.();

        store.set({ undoAnchor: (pane?.offsetLeft ?? 0) + (pane?.offsetWidth ?? 0) / 2 });
        undo.offer(message, step);
    };

    [createSearch, createNavigation, createSelection, createSelectionKeys, createListing, createPanes, createTransfers, createClipboard, createNaming, createUploads, createDragDrop, createMenus, createShortcuts, createCompact]
        .forEach((create) => Object.assign(ctx, create(ctx)));

    function view() {
        const { view: listing, ...state } = store.get();
        const { contents } = state;
        const selectedItems = ctx.selectedItems();
        const selectedRow = selectedItems.length === 1 ? ctx.rowByKey().get(itemKey(selectedItems[0])) : null;
        const searching = isSearching(state.query, state.searchResults);
        const volumeName = ctx.volumeName(contents.volume);

        return {
            ...state,
            ...ctx.paneLayout(),
            listing,
            limits: read().paneWidths,
            currentVolume: contents.volume,
            currentVolumeName: volumeName,
            compact: isCompact(state.windowWidth),
            selecting: ctx.isSelecting(),
            canGoUp: Boolean(state.trashVolume || contents.path.length),
            trailAbove: trailAbove(volumeName, contents.path, Boolean(state.trashVolume)),
            canWrite: contents.canWrite,
            tabs: tabs.store.get().tabs,
            activeTab: tabs.store.get().active,
            searching,
            searchTerm: searching ? state.query.trim() : '',
            rows: ctx.rows(),
            items: ctx.items(),
            selectedItems,
            selectedSize: totalSize(selectedItems),
            singleFile: ctx.singleFile(),
            folderName: contents.path.at(-1)?.name ?? volumeName,
            location: [volumeName, ...(selectedRow ? selectedRow.path : contents.path.map((step) => step.name))].join(' › '),
            totalCount: contents.folders.length + contents.files.length,
            undoNotice: undo.store.get().notice,
            marqueeBox: marquee.store.get().box,
        };
    }

    function checkPreview() {
        previewCheck = false;

        const file = ctx.singleFile();

        if (file !== previewed) {
            previewed = file;
            previews.schedule(file);
        }
    }

    function watchSingleFile() {
        if (!previewCheck) {
            previewCheck = true;
            deferred(checkPreview);
        }
    }

    function fileChanged(file) {
        const { contents } = store.get();
        const row = contents.files.find((candidate) => candidate.id === file.id);
        const fresh = { name: file.name, commentCount: file.commentCount, updatedAt: file.updatedAt };

        if (row && Object.keys(fresh).some((field) => !Object.is(row[field], fresh[field]))) {
            // The row keeps its identity, so the details column does not take it for a newly selected file.
            Object.assign(row, fresh);
            store.set({ contents: { ...contents, files: [...contents.files] } });
        }
    }

    function paneClick() {
        if (!marquee.consumeClick()) {
            ctx.clearSelection();
        }
    }

    function selectInitialFile() {
        const { fileId, preview } = read().initial;

        if (fileId) {
            const key = `file-${fileId}`;

            ctx.select([key], key);
            afterRender(() => ctx.scrollToKey(key));
            store.set({ quickLookOpen: preview });
        }
    }

    function mount() {
        cache.prefetchSubfolders(store.get().contents);
        ctx.fitToViewport();
        ctx.watchWidth();
        window.addEventListener('resize', ctx.fitToViewport);
        ctx.startTrail();
        window.addEventListener('keydown', ctx.keydown);
        selectInitialFile();
    }

    function destroy() {
        stopWatching();
        ctx.stopSearch();
        ctx.stopTypeAhead();
        previews.destroy();
        marquee.destroy();
        ctx.stopCompact();
        ctx.stopWatchingWidth();

        if (typeof window !== 'undefined') {
            window.removeEventListener('resize', ctx.fitToViewport);
            window.removeEventListener('keydown', ctx.keydown);
        }

        ctx.stopTrail();
    }

    function subscribe(listener) {
        const stops = [store, tabs.store, undo.store, marquee.store].map((source) => source.subscribe(listener));

        return () => stops.forEach((stop) => stop());
    }

    const stopWatching = subscribe(watchSingleFile);

    return {
        view,
        subscribe,
        mount,
        destroy,
        fileChanged,
        paneClick,
        startMarquee: marquee.start,
        setWorkedIn: (value) => { workedIn = value; },
        tabLabel: (tab) => ctx.placeName(tab.folderId, tab.volume),
        openTab: tabs.openTab,
        switchTab: tabs.switchTab,
        closeTab: tabs.closeTab,
        undoLast: undo.undoLast,
        dismissUndo: undo.dismiss,
        openQuickLook: () => store.set({ quickLookOpen: true }),
        closeQuickLook: () => store.set({ quickLookOpen: false }),
        openHelp: () => store.set({ helpOpen: true }),
        closeHelp: () => store.set({ helpOpen: false }),
        goBack: ctx.goBack,
        goForward: ctx.goForward,
        openFolder: ctx.openFolder,
        openItem: ctx.openItem,
        itemDoubleClick: (item) => (ctx.isCompact() ? undefined : ctx.openItem(item)),
        openTrash: ctx.openTrash,
        toggleExpand: ctx.toggleExpand,
        onTrashRestored: ctx.onTrashRestored,
        onTrashCount: ctx.onTrashCount,
        setQuery: ctx.setQuery,
        searchKey: ctx.searchKey,
        itemClick: ctx.itemClick,
        clearSelection: ctx.clearSelection,
        setMode: ctx.setMode,
        sortBy: ctx.sortBy,
        setTileSize: ctx.setTileSize,
        saveView: ctx.saveView,
        toggleInfo: ctx.toggleInfo,
        setTreeWidth: ctx.setTreeWidth,
        setInfoWidth: ctx.setInfoWidth,
        savePaneWidth: ctx.savePaneWidth,
        saveRename: ctx.saveRename,
        cancelRename: ctx.cancelRename,
        saveTreeRename: ctx.saveTreeRename,
        cancelTreeRename: ctx.cancelTreeRename,
        closeMove: ctx.closeMove,
        submitMove: ctx.submitMove,
        filesChosen: ctx.filesChosen,
        itemDragStart: ctx.itemDragStart,
        dropOn: ctx.dropOn,
        dropOnTab: ctx.dropOnTab,
        dropOnTrash: ctx.dropOnTrash,
        allowDrop: ctx.allowDrop,
        paneDragEnter: ctx.paneDragEnter,
        paneDragLeave: ctx.paneDragLeave,
        paneDragOver: ctx.paneDragOver,
        paneDrop: ctx.paneDrop,
        itemContextMenu: ctx.itemContextMenu,
        itemActions: ctx.itemActions,
        treeContextMenu: ctx.treeContextMenu,
        backgroundContextMenu: ctx.backgroundContextMenu,
        closeMenu: ctx.closeMenu,
        keydown: ctx.keydown,
        copyToClipboard: ctx.copyToClipboard,
        paste: ctx.paste,
        remove: ctx.remove,
        createFolder: ctx.createFolder,
        createFolderWithItems: ctx.createFolderWithItems,
        startRename: ctx.startRename,
        upload: ctx.upload,
        pressStart: ctx.pressStart,
        pressMove: ctx.pressMove,
        pressEnd: ctx.pressEnd,
        pressClick: ctx.pressClick,
        endSelecting: ctx.endSelecting,
        selectAll: ctx.selectAll,
        actOnSelection: ctx.actOnSelection,
        goUp: ctx.goUp,
        goTo: ctx.goTo,
        goToTrash: ctx.goToTrash,
        openOptions: ctx.openOptions,
        openAdding: ctx.openAdding,
        openPlaces: ctx.openPlaces,
        closeSheet: ctx.closeSheet,
        runSheetEntry: ctx.runSheetEntry,
    };
}
