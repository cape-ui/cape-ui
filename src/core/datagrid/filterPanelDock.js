import { createStore } from '../state/store.js';

export const DEFAULT_PANEL_WIDTH = 320;

const PANEL_GAP = 16;

export function panelReserveOf(panelWidth) {
    return panelWidth + PANEL_GAP;
}

export function isDocked({ panelRendered, enabled, availableWidth, baseWidth, reserve }) {
    return panelRendered && enabled !== false && availableWidth >= baseWidth + reserve;
}

export function dockedExtraWidth(docked, reserve) {
    return docked ? reserve : 0;
}

export function dockedHeaderStyle(docked, reserve) {
    return docked ? { maxWidth: `calc(100% - ${reserve}px)` } : {};
}

/**
 * Whether a filter panel beside a table is open, remembered per browser, and whether it has
 * been drawn yet. `restore()` reads what the browser remembers.
 *
 * @param {{ storageKey: string }} host
 */
export function createFilterPanelDock({ storageKey }) {
    const store = createStore({ filtersOpen: false, panelRendered: false });

    function storedOpen() {
        return typeof window !== 'undefined' && window.localStorage?.getItem(storageKey) === '1';
    }

    function restore() {
        const open = storedOpen();

        store.set(open ? { filtersOpen: true, panelRendered: true } : { filtersOpen: false });
    }

    function toggleFilters() {
        const filtersOpen = !store.get().filtersOpen;

        store.set({ filtersOpen });
        window.localStorage?.setItem(storageKey, filtersOpen ? '1' : '0');
    }

    function opened(open) {
        if (open) {
            store.set({ panelRendered: true });
        }
    }

    function enabledChanged(enabled) {
        if (enabled !== false && store.get().filtersOpen) {
            store.set({ panelRendered: true });
        }
    }

    return { store, view: store.get, subscribe: store.subscribe, restore, toggleFilters, opened, enabledChanged };
}
