import { cacheKey } from './folderCache.js';
import { itemKey } from './items.js';
import { browserTrail, memoryTrail } from './trail.js';

export function placeUrl(pageUrl, origin, { volume, folderId = null, fileId = null }, firstVolume) {
    const url = new URL(pageUrl, origin);

    if (volume !== firstVolume) {
        url.searchParams.set('volume', volume);
    }

    if (folderId) {
        url.searchParams.set('folder', folderId);
    }

    if (fileId) {
        url.searchParams.set('file', fileId);
    }

    return url.toString();
}

export function trashUrlOf(placeAddress) {
    const url = new URL(placeAddress);
    url.searchParams.set('trash', '1');

    return url.toString();
}

export function enclosingPlace(path) {
    return path.length ? { folderId: path.at(-2)?.id ?? null, selectKey: `folder-${path.at(-1).id}` } : null;
}

export function createNavigation(ctx) {
    const { store, read, http, cache } = ctx;
    const trail = (read().embedded ? memoryTrail : browserTrail)((state) => showPlace(state));

    let historyIndex = 0;
    let historyMax = 0;
    let requestedKey = cacheKey(read().initial.contents.volume, read().initial.contents.folderId);

    cache.put(read().initial.contents.volume, read().initial.contents.folderId, read().initial.contents);

    function pageUrl(volume, folderId, fileId = null) {
        if (typeof window === 'undefined') {
            return null;
        }

        return placeUrl(read().pageUrl, window.location.origin, { volume, folderId, fileId }, store.get().volumes[0]?.key);
    }

    function updateHistoryButtons() {
        store.set({ canGoBack: historyIndex > 0, canGoForward: historyIndex < historyMax });
    }

    function pushPlace(state, url) {
        historyIndex++;
        historyMax = historyIndex;
        trail.push({ ...state, index: historyIndex }, url);
        updateHistoryButtons();
    }

    function syncFileInUrl() {
        const { contents } = store.get();

        trail.rename(pageUrl(contents.volume, contents.folderId, ctx.singleFile()?.id ?? null));
    }

    function showContents(payload) {
        store.set({ contents: payload, view: { ...payload.view } });
        ctx.rememberActiveTab();
    }

    async function load(volume, folderId, { quiet = false } = {}) {
        const key = cacheKey(volume, folderId);
        const cached = cache.get(volume, folderId);
        requestedKey = key;

        if (cached && !quiet) {
            showContents(cached);
        }

        store.set({ loading: !quiet && !cached });

        try {
            const payload = await cache.fetch(volume, folderId, { fresh: true });

            if (requestedKey === key) {
                showContents(payload);
            }

            cache.prefetchSubfolders(payload);
        } catch (error) {
            ctx.toast('danger', 'folderNotLoaded', {}, error);
        } finally {
            store.set({ loading: false });
        }
    }

    async function loadTree() {
        try {
            const { data } = await http.get(read().endpoints.folders);
            store.set({ volumes: data.data.volumes });
        } catch {
            // The tree is a shortcut; the folder view stays usable with the copy it has.
        }
    }

    async function fetchChildren(folderId, options = {}) {
        const payload = await cache.fetch(ctx.volumeOf(folderId), folderId, options);

        return { folders: payload.folders, files: payload.files };
    }

    function showChildren(folderId, level) {
        store.set({ children: new Map(store.get().children).set(folderId, level) });
    }

    function markExpanded(folderId) {
        store.set({ expanded: new Set(store.get().expanded).add(folderId) });
    }

    async function expand(folder) {
        if (store.get().expanded.has(folder.id)) {
            return;
        }

        const cached = cache.get(ctx.volumeOf(folder.id), folder.id);

        if (cached) {
            showChildren(folder.id, { folders: cached.folders, files: cached.files });
            markExpanded(folder.id);
        }

        try {
            const level = await fetchChildren(folder.id, { fresh: Boolean(cached) });
            showChildren(folder.id, level);
            markExpanded(folder.id);
            cache.prefetchSubfolders(level);
        } catch (error) {
            if (!cached) {
                ctx.toast('danger', 'folderNotLoaded', {}, error);
            }
        }
    }

    function collapse(folder) {
        const next = new Set(store.get().expanded);
        next.delete(folder.id);
        store.set({ expanded: next });
    }

    const toggleExpand = (folder) => (store.get().expanded.has(folder.id) ? collapse(folder) : expand(folder));

    async function reloadExpanded() {
        const ids = [...store.get().expanded];
        const levels = await Promise.all(ids.map((id) => fetchChildren(id, { fresh: true }).catch(() => null)));
        const nextChildren = new Map();
        const nextExpanded = new Set();

        ids.forEach((id, index) => {
            if (levels[index]) {
                nextChildren.set(id, levels[index]);
                nextExpanded.add(id);
            }
        });

        store.set({ children: nextChildren, expanded: nextExpanded });
    }

    function refresh() {
        const { contents } = store.get();

        cache.clear();

        return Promise.all([load(contents.volume, contents.folderId, { quiet: true }), loadTree(), reloadExpanded(), ctx.runSearch()]);
    }

    function openFolder(folderId, selectKey = null, volume = ctx.volumeOf(folderId)) {
        const { contents, trashVolume } = store.get();

        if (folderId === contents.folderId && volume === contents.volume && !trashVolume) {
            return Promise.resolve();
        }

        store.set({ trashVolume: null, expanded: new Set() });
        ctx.setQuery('');
        pushPlace({ volume, folder: folderId }, pageUrl(volume, folderId));
        store.set({ selected: new Set(selectKey ? [selectKey] : []), anchorKey: selectKey });

        return load(volume, folderId);
    }

    function openItem(item) {
        if (item.type === 'folder') {
            openFolder(item.id);
        } else {
            ctx.select([itemKey(item)], itemKey(item));
            store.set({ quickLookOpen: true });
        }
    }

    function openEnclosing() {
        const place = enclosingPlace(store.get().contents.path);

        if (place) {
            openFolder(place.folderId, place.selectKey);
        }
    }

    function showPlace(state) {
        historyIndex = state.index ?? 0;
        updateHistoryButtons();
        ctx.setQuery('');
        store.set({ expanded: new Set(), selected: new Set() });

        if (state.trash) {
            showTrash(state.volume);
        } else {
            store.set({ trashVolume: null });
            load(state.volume ?? store.get().volumes[0]?.key, state.folder ?? null);
        }
    }

    function showTrash(volume) {
        const { contents } = store.get();

        store.set({ trashVolume: volume });

        if (volume !== contents.volume || contents.folderId !== null) {
            load(volume, null, { quiet: true });
        }
    }

    function openTrash(volume = store.get().contents.volume) {
        if (store.get().trashVolume === volume) {
            return;
        }

        ctx.setQuery('');
        ctx.clearSelection();
        pushPlace({ volume, trash: true }, typeof window === 'undefined' ? null : trashUrlOf(pageUrl(volume, null)));
        showTrash(volume);
    }

    function onTrashRestored() {
        cache.clear();
        loadTree();
    }

    function onTrashCount(count) {
        store.set({ trashCount: count });
        loadTree();

        if (count === 0) {
            openFolder(null, null, store.get().trashVolume);
        }
    }

    function startTrail() {
        const { contents } = store.get();
        const startsInTrash = !read().embedded && new URL(window.location.href).searchParams.has('trash') && contents.canWrite;

        trail.start({ volume: contents.volume, folder: contents.folderId, trash: startsInTrash, index: 0 });

        if (startsInTrash) {
            showTrash(contents.volume);
        }
    }

    return {
        load,
        loadTree,
        expand,
        collapse,
        toggleExpand,
        refresh,
        openFolder,
        openItem,
        openEnclosing,
        openTrash,
        onTrashRestored,
        onTrashCount,
        syncFileInUrl,
        startTrail,
        stopTrail: () => trail.stop(),
        goBack: () => trail.back(),
        goForward: () => trail.forward(),
    };
}
