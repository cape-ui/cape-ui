import { createReactions } from '../state/reactions.js';
import { createStore } from '../state/store.js';
import { carriesFiles, carriesItems } from './dragItems.js';

export const targetKey = (volume, id) => `${volume}:${id ?? 'root'}`;

export function foldersById(volumes) {
    return new Map(volumes.flatMap((volume) => volume.folders.map((folder) => [folder.id, folder])));
}

export function parentIds(byId) {
    return new Set([...byId.values()].map((folder) => folder.parentId).filter((id) => id !== null));
}

export function visibleFolders(volume, byId, expanded) {
    return volume.folders.filter((folder) => {
        for (let parentId = folder.parentId; parentId !== null; parentId = byId.get(parentId)?.parentId ?? null) {
            if (!expanded.has(parentId)) {
                return false;
            }
        }

        return true;
    });
}

export function withPath(expanded, path) {
    const next = new Set(expanded);
    path.forEach((step) => next.add(step.id));

    return next;
}

/**
 * The tree of volumes and folders: which are unfolded and what a drag is held over.
 * `read` returns `volumes`, `currentVolume` and `path`; `emit` reports `drop` and `drop-trash`.
 *
 * @param {{read: () => object, emit: (name: string, ...payload: unknown[]) => void}} host
 */
export function createFolderTree({ read, emit }) {
    const store = createStore({ expanded: new Set(), hovered: null });

    function view() {
        const { expanded, hovered } = store.get();
        const byId = foldersById(read().volumes);

        return {
            expanded,
            hovered,
            parentsWithChildren: parentIds(byId),
            visibleFolders: (volume) => visibleFolders(volume, byId, expanded),
        };
    }

    function showPath(path) {
        store.set({ expanded: withPath(store.get().expanded, path) });
    }

    function toggle(folder) {
        const next = new Set(store.get().expanded);
        next.has(folder.id) ? next.delete(folder.id) : next.add(folder.id);
        store.set({ expanded: next });
    }

    function over(event, volume, id) {
        if (carriesItems(event) || carriesFiles(event)) {
            event.preventDefault();
            event.stopPropagation();
            store.set({ hovered: targetKey(volume, id) });
        }
    }

    function drop(event, volume, id) {
        store.set({ hovered: null });
        emit('drop', event, id, volume);
    }

    function overTrash(event, volume) {
        if (carriesItems(event) && volume === read().currentVolume) {
            event.preventDefault();
            event.stopPropagation();
            store.set({ hovered: `${volume}:trash` });
        }
    }

    function dropOnTrash(event, volume) {
        store.set({ hovered: null });
        emit('drop-trash', event, volume);
    }

    const reactions = createReactions();

    reactions.onSetting(() => read().path, showPath, { immediate: true });

    return { view, subscribe: store.subscribe, destroy: () => {}, observed: reactions.observed, sync: reactions.sync, toggle, over, drop, overTrash, dropOnTrash, leave: () => store.set({ hovered: null }) };
}
