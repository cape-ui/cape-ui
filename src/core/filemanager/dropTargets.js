import { createStore } from '../state/store.js';
import { carriesFiles, carriesItems } from './dragItems.js';

const carriesSomething = (event) => carriesItems(event) || carriesFiles(event);

/**
 * Which folder of a list or grid a drag is held over. `emit('drop', event, folderId)` reports a drop on one.
 *
 * @param {{emit: (name: string, event: DragEvent, folderId: number) => void}} host
 */
export function createFolderDrop({ emit }) {
    const store = createStore({ hoveredFolder: null });

    function over(event, item) {
        if (item.type === 'folder' && carriesSomething(event)) {
            event.preventDefault();
            event.stopPropagation();
            store.set({ hoveredFolder: item.id });
        }
    }

    function drop(event, item) {
        if (item.type === 'folder') {
            event.preventDefault();
            event.stopPropagation();
            store.set({ hoveredFolder: null });
            emit('drop', event, item.id);
        }
    }

    return { view: () => store.get(), subscribe: store.subscribe, destroy: () => {}, over, drop, leave: () => store.set({ hoveredFolder: null }) };
}

/**
 * Which tab a drag is held over. `emit('drop', event, index)` reports a drop on one.
 *
 * @param {{emit: (name: string, event: DragEvent, index: number) => void}} host
 */
export function createTabDrop({ emit }) {
    const store = createStore({ hovered: null });

    function over(event, index) {
        if (carriesSomething(event)) {
            event.preventDefault();
            store.set({ hovered: index });
        }
    }

    function drop(event, index) {
        store.set({ hovered: null });
        emit('drop', event, index);
    }

    return { view: () => store.get(), subscribe: store.subscribe, destroy: () => {}, over, drop, leave: () => store.set({ hovered: null }) };
}
