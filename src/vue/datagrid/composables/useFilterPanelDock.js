import { computed, onMounted, ref, watch } from 'vue';
import { isHydrating } from '../../composables/useHydration.js';
import { useViewWidth, VIEW_BASE_WIDTH } from '../../composables/useViewWidth.js';
import { createFilterPanelDock, DEFAULT_PANEL_WIDTH, dockedExtraWidth, dockedHeaderStyle, isDocked, panelReserveOf } from '../../../core/datagrid/filterPanelDock.js';
import { storeRef } from './storeRef.js';

/**
 * Dock-vs-float logic for a filter panel beside a data table.
 *
 * The panel sits next to the table when the viewport is wide enough, and floats
 * over a backdrop when it is not. The page widens to make room when docked, so
 * the table never shrinks. Whether the panel is open is remembered per browser.
 *
 * The view's own width comes from `useViewWidth` — a list without a filter panel calls that
 * one directly and gets the same maximum.
 *
 * @param {string} storageKey  localStorage key for the open/closed state.
 * @param {object} [options]
 * @param {number} [options.baseWidth]  Table width without the panel.
 * @param {number} [options.panelWidth] Panel width to reserve beside the table.
 * @param {import('vue').Ref<boolean> | import('vue').ComputedRef<boolean>} [options.enabled]
 *   When false the panel is neither docked nor visible (e.g. a tab that has no filters).
 * @returns {{ root, filtersOpen, panelRendered, docked, rootStyle, headerStyle, toggleFilters }}
 */
export function useFilterPanelDock(storageKey, options = {}) {
    const { baseWidth = VIEW_BASE_WIDTH, panelWidth = DEFAULT_PANEL_WIDTH, enabled = null } = options;

    const reserve = panelReserveOf(panelWidth);
    const dock = createFilterPanelDock({ storageKey });

    const hydrating = isHydrating();

    if (!hydrating) {
        dock.restore();
    }

    const filtersOpen = storeRef(dock.store, 'filtersOpen');
    const panelRendered = storeRef(dock.store, 'panelRendered');
    const extraWidth = ref(0);

    const { root, rootStyle, availableWidth } = useViewWidth({ baseWidth, extraWidth });

    watch(filtersOpen, dock.opened);

    if (hydrating) {
        onMounted(dock.restore);
    }

    if (enabled) {
        watch(enabled, dock.enabledChanged);
    }

    const docked = computed(() => isDocked({
        panelRendered: panelRendered.value,
        enabled: enabled ? enabled.value : true,
        availableWidth: availableWidth.value,
        baseWidth,
        reserve,
    }));

    watch(docked, (value) => {
        extraWidth.value = dockedExtraWidth(value, reserve);
    }, { immediate: true });

    const headerStyle = computed(() => dockedHeaderStyle(docked.value, reserve));

    return { root, filtersOpen, panelRendered, docked, rootStyle, headerStyle, toggleFilters: dock.toggleFilters };
}
