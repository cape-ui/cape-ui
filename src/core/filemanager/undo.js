import { createStore } from '../state/store.js';

const DEPTH = 20;

export function originGroups(origins) {
    const groups = new Map();

    origins.forEach(({ type, id, volume, folderId }) => {
        const key = `${volume}:${folderId ?? ''}`;
        const group = groups.get(key) ?? { volume, folderId, folders: [], files: [] };
        group[type === 'folder' ? 'folders' : 'files'].push(id);
        groups.set(key, group);
    });

    return [...groups.values()];
}

export async function moveBack(http, moveUrl, origins) {
    for (const group of originGroups(origins)) {
        await http.send(moveUrl, 'PUT', { folders: group.folders, files: group.files, target_volume: group.volume, target_id: group.folderId });
    }
}

/**
 * The steps that can be taken back, newest last, and the notice offering the latest one.
 *
 * @param {{onUndo: () => Promise<void>|void, onFailure: (error: unknown) => void}} host
 */
export function createUndo({ onUndo, onFailure }) {
    const store = createStore({ notice: null });
    const steps = [];
    let sequence = 0;

    function offer(message, undo) {
        steps.push(undo);
        steps.splice(0, Math.max(0, steps.length - DEPTH));
        store.set({ notice: { id: ++sequence, message } });
    }

    async function undoLast() {
        const undo = steps.pop();
        store.set({ notice: null });

        if (!undo) {
            return;
        }

        try {
            await undo();
            await onUndo();
        } catch (error) {
            onFailure(error);
        }
    }

    function dismiss() {
        store.set({ notice: null });
    }

    return { store, offer, undoLast, dismiss };
}
