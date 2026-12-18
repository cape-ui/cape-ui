import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { createFilterPanelDock, dockedExtraWidth, dockedHeaderStyle, isDocked, panelReserveOf } from '../../src/core/datagrid/filterPanelDock.js';
import { createAutoMobileMode } from '../../src/core/datagrid/mobileMode.js';

function storage(initial = {}) {
    const items = { ...initial };

    return { items, getItem: (key) => items[key] ?? null, setItem: (key, value) => { items[key] = String(value); } };
}

function fakeWindow({ narrow = false, search = '', session = {}, local = {} } = {}) {
    const media = {
        matches: narrow,
        listener: null,
        addEventListener: (name, listener) => { media.listener = listener; },
        removeEventListener: () => { media.listener = null; },
    };

    return { media, matchMedia: () => media, location: { search }, sessionStorage: storage(session), localStorage: storage(local) };
}

afterEach(() => {
    delete globalThis.window;
});

test('a small screen switches to the narrow mode and a wide one back', () => {
    globalThis.window = fakeWindow({ narrow: true });

    const state = { mode: 'table' };
    const mobileMode = createAutoMobileMode({ state, key: 'boats', narrow: 'cards', wide: 'table' });

    mobileMode.prepare();
    assert.equal(mobileMode.view().isNarrow, true);

    mobileMode.mount();
    assert.equal(state.mode, 'cards');

    window.media.listener({ matches: false });
    assert.equal(state.mode, 'table');
    assert.equal(mobileMode.view().isNarrow, false);

    mobileMode.destroy();
    assert.equal(window.media.listener, null);
});

test('a mode the person chose, or one named in the address, is left alone', () => {
    globalThis.window = fakeWindow({ narrow: true });

    const chosen = { mode: 'table' };
    const first = createAutoMobileMode({ state: chosen, key: 'boats', narrow: 'cards' });

    first.prepare();
    first.markChosen();
    first.mount();
    assert.equal(chosen.mode, 'table');

    globalThis.window = fakeWindow({ narrow: true, search: '?mode=table' });

    const linked = { mode: 'table' };
    const second = createAutoMobileMode({ state: linked, key: 'berths', narrow: 'cards' });

    second.prepare();
    second.mount();
    assert.equal(linked.mode, 'table');
});

test('the wide mode is remembered for the session when asked', () => {
    globalThis.window = fakeWindow({ narrow: false, session: { 'datagrid.mode.wide.boats': 'gallery' } });

    const state = { mode: 'cards' };
    const mobileMode = createAutoMobileMode({ state, key: 'boats', narrow: 'cards', wide: 'table', remember: true });

    mobileMode.prepare();
    mobileMode.mount();
    assert.equal(state.mode, 'gallery');

    mobileMode.trackWideChoice('table');
    assert.equal(window.sessionStorage.items['datagrid.mode.wide.boats'], 'table');
});

test('the filter panel remembers whether it was open and stays drawn once shown', () => {
    globalThis.window = fakeWindow({ local: { 'boats.filters': '1' } });

    const dock = createFilterPanelDock({ storageKey: 'boats.filters' });

    assert.deepEqual(dock.view(), { filtersOpen: false, panelRendered: false });

    dock.restore();
    assert.deepEqual(dock.view(), { filtersOpen: true, panelRendered: true });

    dock.toggleFilters();
    assert.deepEqual(dock.view(), { filtersOpen: false, panelRendered: true });
    assert.equal(window.localStorage.items['boats.filters'], '0');
});

test('a closed panel is drawn when it opens, or when its tab is enabled while open', () => {
    globalThis.window = fakeWindow();

    const dock = createFilterPanelDock({ storageKey: 'berths.filters' });

    dock.restore();
    dock.enabledChanged(true);
    assert.equal(dock.view().panelRendered, false);

    dock.toggleFilters();
    dock.opened(true);
    assert.equal(dock.view().panelRendered, true);
});

test('a filter panel docks only when drawn, enabled and given the room', () => {
    const reserve = panelReserveOf(320);
    const room = { panelRendered: true, enabled: true, availableWidth: 1900, baseWidth: 1536, reserve };

    assert.equal(reserve, 336);
    assert.equal(isDocked(room), true);
    assert.equal(isDocked({ ...room, availableWidth: 1800 }), false);
    assert.equal(isDocked({ ...room, enabled: false }), false);
    assert.equal(isDocked({ ...room, panelRendered: false }), false);
    assert.equal(dockedExtraWidth(true, reserve), 336);
    assert.equal(dockedExtraWidth(false, reserve), 0);
    assert.deepEqual(dockedHeaderStyle(true, reserve), { maxWidth: 'calc(100% - 336px)' });
    assert.deepEqual(dockedHeaderStyle(false, reserve), {});
});
