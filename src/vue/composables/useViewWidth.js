import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { observeAvailableWidth, VIEW_BASE_WIDTH, VIEW_TOOLBAR_HEIGHT, viewWidthStyle } from '../../core/layout/viewWidth.js';

export { VIEW_BASE_WIDTH, VIEW_TOOLBAR_HEIGHT };

/**
 * How wide a view is allowed to grow, and how tall its toolbar is.
 *
 * Both belong to the view as a whole rather than to anything inside it, and both are read
 * back by whatever has to line up with the toolbar — the sticky header, a docked filter panel,
 * a floating bar. One owner keeps the views the same width, so moving between two of them does
 * not shift the content under the reader.
 *
 * The point is the one place, not the one number: a view that genuinely needs more room says
 * so through `baseWidth`, where the deviation carries a name instead of hiding in a utility
 * class on the markup.
 *
 * Bind `root` and `rootStyle` on the view's outermost element:
 *
 *     const { root, rootStyle } = useViewWidth();
 *     <div ref="root" class="mx-auto w-full" :style="rootStyle">
 *
 * `useFilterPanelDock` wraps this and widens the view while a panel is docked; a view with a
 * panel calls that one instead.
 *
 * @param {object} [options]
 * @param {number} [options.baseWidth] Widest this view may become without a docked panel.
 *   Only where the content earns it — the products list carries more columns than the rest.
 * @param {import('vue').Ref<number>} [options.extraWidth] Room a docked panel adds on top.
 * @returns {{ root, rootStyle, availableWidth }}
 */
export function useViewWidth(options = {}) {
    const { baseWidth = VIEW_BASE_WIDTH, extraWidth = null } = options;

    const root = ref(null);
    const availableWidth = ref(0);

    let stopObserving = null;

    const rootStyle = computed(() => viewWidthStyle(baseWidth, extraWidth?.value));

    onMounted(() => {
        stopObserving = observeAvailableWidth(root.value, (width) => {
            availableWidth.value = width;
        });
    });

    onBeforeUnmount(() => stopObserving?.());

    return { root, rootStyle, availableWidth };
}
