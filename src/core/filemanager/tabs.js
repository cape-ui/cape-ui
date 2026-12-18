import { createStore } from '../state/store.js';

const SAVE_DELAY = 400;

export function initialTabs(saved, activeIndex, start) {
    const tabs = saved.length ? saved.map((tab) => ({ ...tab })) : [start];
    const active = saved.length ? activeIndex : 0;

    tabs[active] = { ...start };

    return { tabs, active };
}

export function withoutTab({ tabs, active }, index) {
    const remaining = tabs.filter((tab, at) => at !== index);

    if (index === active) {
        return { tabs: remaining, active: Math.min(index, remaining.length - 1) };
    }

    return { tabs: remaining, active: index < active ? active - 1 : active };
}

export function tabsPayload({ tabs, active }) {
    return { tabs: tabs.map((tab) => ({ volume: tab.volume, folder_id: tab.folderId })), active_tab: active };
}

/**
 * The open tabs, each a place, and which of them is shown.
 *
 * @param {{saved: object[], activeIndex: number, start: {volume: string, folderId: number|null}, save: (payload: object) => Promise<unknown>, here: () => object, open: (place: object) => void}} host
 */
export function createTabs({ saved, activeIndex, start, save, here, open }) {
    const store = createStore(initialTabs(saved, activeIndex, start));
    let saveTimer = null;

    function saveTabs() {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
            save(tabsPayload(store.get())).catch(() => null);
        }, SAVE_DELAY);
    }

    function rememberActiveTab() {
        const { tabs, active } = store.get();
        const current = tabs[active];
        const location = here();

        if (current && (current.volume !== location.volume || current.folderId !== location.folderId)) {
            store.set({ tabs: tabs.map((tab, index) => (index === active ? location : tab)) });
            saveTabs();
        }
    }

    function openTab(location = here()) {
        const tabs = [...store.get().tabs, { ...location }];

        store.set({ tabs, active: tabs.length - 1 });
        saveTabs();
        open(location);
    }

    function switchTab(index) {
        if (index === store.get().active) {
            return;
        }

        store.set({ active: index });
        saveTabs();
        open(store.get().tabs[index]);
    }

    function closeTab(index) {
        const state = store.get();

        if (state.tabs.length === 1) {
            return;
        }

        const next = withoutTab(state, index);

        store.set(next);

        if (index === state.active) {
            open(next.tabs[next.active]);
        }

        saveTabs();
    }

    return { store, rememberActiveTab, openTab, switchTab, closeTab };
}
