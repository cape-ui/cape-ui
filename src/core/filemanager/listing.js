import { sortItems } from './sorting.js';

const NEWEST_FIRST = ['modified', 'added', 'size'];

export function orderLevel(level, { query = '', sortBy, sortDirection }, filterByName = true) {
    const needle = query.trim().toLowerCase();
    const matches = (item) => !filterByName || !needle || item.name.toLowerCase().includes(needle);

    if (sortBy !== 'name') {
        return sortItems([...level.folders, ...level.files].filter(matches), sortBy, sortDirection);
    }

    return [...sortItems(level.folders.filter(matches), sortBy, sortDirection), ...sortItems(level.files.filter(matches), sortBy, sortDirection)];
}

export function searchRows(results, order) {
    const toRow = (item, group, index) => ({ item, depth: 0, parentId: item.parentId, path: item.path, group, groupStart: index === 0 });
    const byName = orderLevel(results, order, false).map((item, index) => toRow(item, 'names', index));
    const byContent = orderLevel({ folders: [], files: results.contentFiles }, order, false).map((item, index) => toRow(item, 'content', index));

    return [...byName, ...byContent];
}

export function folderRows({ contents, mode, expanded, children }, order) {
    const result = [];

    const walk = (level, depth, parentId, path) => {
        for (const item of orderLevel(level, order)) {
            result.push({ item, depth, parentId, path });

            if (mode === 'list' && item.type === 'folder' && expanded.has(item.id) && children.has(item.id)) {
                walk(children.get(item.id), depth + 1, item.id, [...path, item.name]);
            }
        }
    };

    walk(contents, 0, contents.folderId, contents.path.map((step) => step.name));

    return result;
}

export function isSearching(query, searchResults) {
    return query.trim() !== '' && searchResults !== null;
}

export function nextSort(view, column) {
    if (view.sortBy === column) {
        return { ...view, sortDirection: view.sortDirection === 'asc' ? 'desc' : 'asc' };
    }

    return { ...view, sortBy: column, sortDirection: NEWEST_FIRST.includes(column) ? 'desc' : 'asc' };
}

export function viewPayload(contents, view) {
    return {
        volume: contents.volume,
        folder_id: contents.folderId,
        mode: view.mode,
        tile_size: view.tileSize,
        sort_by: view.sortBy,
        sort_direction: view.sortDirection,
    };
}

export function createListing(ctx) {
    const { store, read, http } = ctx;

    function saveView() {
        const { contents, view } = store.get();

        http.send(read().endpoints.view, 'PUT', viewPayload(contents, view)).catch(() => ctx.toast('warning', 'viewNotSaved'));
    }

    function setMode(mode) {
        store.set({ view: { ...store.get().view, mode } });
        saveView();
    }

    function sortBy(column) {
        store.set({ view: nextSort(store.get().view, column) });
        saveView();
    }

    function setTileSize(tileSize) {
        store.set({ view: { ...store.get().view, tileSize } });
    }

    return { saveView, setMode, sortBy, setTileSize };
}
