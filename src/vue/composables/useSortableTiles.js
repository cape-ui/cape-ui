import { getCurrentScope, nextTick, onScopeDispose, ref, shallowRef } from 'vue';
import { createSortableTiles } from '../../core/behaviour/sortableTiles.js';

/**
 * Dragging a tile into a new place, by pointer events rather than by the browser's own drag:
 * the tile follows the finger, the gap the others open up is the preview, and the list is
 * reordered as the pointer travels instead of once on release.
 *
 * `container` is a ref to the element holding the tiles, each marked with the given attribute.
 * `list` is a ref to the working array — it is reordered in place as the drag goes on.
 */
export function useSortableTiles({ container, list, attribute = 'data-tile', onReorder = null, enabled = null, threshold = 0 }) {
    const heldIndex = ref(-1);
    const heldOffset = ref({ x: 0, y: 0 });
    const settling = ref(false);
    const settleIndex = ref(-1);

    const tiles = createSortableTiles({
        container: () => container.value,
        list: { get: () => list.value, set: (next) => { list.value = next; } },
        attribute,
        onReorder,
        enabled: () => (enabled === null ? true : Boolean(enabled.value ?? enabled)),
        threshold,
        afterRender: nextTick,
    });

    const state = shallowRef(tiles.view());

    const stop = tiles.subscribe((next) => {
        state.value = next;
        heldIndex.value = next.heldIndex;
        heldOffset.value = next.heldOffset;
        settling.value = next.settling;
        settleIndex.value = next.settleIndex;
    });

    if (getCurrentScope()) {
        onScopeDispose(stop);
    }

    function tracked(read) {
        return (index) => {
            state.value;

            return read(index);
        };
    }

    const { grab, move, drop, cancel, measureSlots, wasDragged } = tiles;
    const styleFor = tracked(tiles.styleFor);
    const held = tracked(tiles.held);
    const settlingAt = tracked(tiles.settlingAt);

    return { heldIndex, heldOffset, settling, settleIndex, grab, move, drop, cancel, styleFor, held, settlingAt, measureSlots, wasDragged };
}
