import { createReactions } from '../state/reactions.js';
import { createStore } from '../state/store.js';

export const encodeTarget = (volume, folderId) => `${volume}:${folderId ?? ''}`;

export function decodeTarget(target) {
    const [volume, folderId] = target.split(':');

    return { volume, folderId: folderId ? Number(folderId) : null };
}

// Em spaces survive HTML whitespace collapsing, so the picker shows the tree without markup of its own.
const indent = (depth) => ' '.repeat(depth);

export function targetOptions(volumes, currentVolume, items) {
    const moved = new Set(items.filter((item) => item.type === 'folder').map((item) => item.id));

    return volumes.filter((volume) => volume.key === currentVolume).flatMap((volume) => [
        { value: encodeTarget(volume.key, null), label: volume.name, depth: 0 },
        ...volume.folders.filter((folder) => !moved.has(folder.id)).map((folder) => ({ value: encodeTarget(volume.key, folder.id), label: indent(folder.depth + 1) + folder.name, depth: folder.depth + 1 })),
    ]);
}

/**
 * The dialog that asks where to move items. `read` returns `open`, `items`, `foldersUrl` and `currentVolume`;
 * `emit('submit', { volume, folderId })` reports the chosen place.
 *
 * @param {{read: () => object, emit: (name: string, payload: object) => void, http: {get: Function}}} host
 */
export function createMoveTargets({ read, emit, http }) {
    const store = createStore({ volumes: [], target: '', failed: false });

    function view() {
        const { volumes, target, failed } = store.get();

        return { target, failed, options: targetOptions(volumes, read().currentVolume, read().items) };
    }

    function opened(open) {
        if (!open) {
            return;
        }

        store.set({ target: encodeTarget(read().currentVolume, null) });

        return load();
    }

    async function load() {
        store.set({ failed: false });

        try {
            const { data } = await http.get(read().foldersUrl);
            store.set({ volumes: data?.data?.volumes ?? [], failed: false });
        } catch {
            store.set({ volumes: [], failed: true });
        }
    }

    function submit() {
        emit('submit', decodeTarget(store.get().target));
    }

    const reactions = createReactions();

    reactions.onSetting(() => read().open, opened);

    return { view, subscribe: store.subscribe, destroy: () => {}, observed: reactions.observed, sync: reactions.sync, submit, load, setTarget: (target) => store.set({ target }) };
}
