import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { createDataTable } from '../../src/core/datagrid/dataTable.js';
import { nextSort } from '../../src/core/datagrid/sorting.js';
import { isDirty, mergeQuery, ownsHistoryMove, readQuery, toParams, toQuery, urlPrefixOf, viewKey } from '../../src/core/datagrid/tableQuery.js';
import { createViewCache } from '../../src/core/datagrid/viewCache.js';

const DEFAULTS = { q: '', harbour: '', afloat: false, sort: 'name', dir: 'asc', page: 1, perPage: 10, cols: 'name,berth' };

const BOATS = [
    { id: 1, name: 'Grey Heron', berth: 'A4' },
    { id: 2, name: 'Low Tide', berth: 'B1' },
];

function shapeOf(overrides = {}) {
    return { defaults: DEFAULTS, clientOnly: ['cols'], filterParams: ['harbour'], urlPrefix: '', ...overrides };
}

function harbourOffice(answers = {}) {
    const requests = [];

    async function get(url, { params }) {
        requests.push({ url, params });

        if (answers.fail) {
            throw new Error('The harbour office is closed');
        }

        return { data: { data: { rows: BOATS.map((boat) => ({ ...boat, page: params.page })), meta: { total: 2, page: params.page } } } };
    }

    return { get, requests };
}

function fakeWindow(address) {
    const listeners = {};
    const location = new URL(address, 'https://harbour.test');
    const entries = [];

    function move(url) {
        const next = new URL(url, location.origin);

        location.pathname = next.pathname;
        location.search = next.search;
        location.hash = next.hash;
    }

    return {
        location,
        entries,
        listeners,
        history: {
            state: null,
            pushState: (state, title, url) => { entries.push(['push', url]); move(url); },
            replaceState: (state, title, url) => { entries.push(['replace', url]); move(url); },
        },
        addEventListener: (name, listener) => { listeners[name] = listener; },
        removeEventListener: (name) => { delete listeners[name]; },
    };
}

const settled = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(() => {
    delete globalThis.window;
});

test('a sorted field turns its direction, a new one starts descending', () => {
    assert.deepEqual(nextSort({ sort: 'name', dir: 'desc' }, 'name'), { sort: 'name', dir: 'asc' });
    assert.deepEqual(nextSort({ sort: 'name', dir: 'asc' }, 'name'), { sort: 'name', dir: 'desc' });
    assert.deepEqual(nextSort({ sort: 'name', dir: 'asc' }, 'berth'), { sort: 'berth', dir: 'desc' });
});

test('only what differs from the defaults is written into the address', () => {
    const state = { ...DEFAULTS, harbour: 'north', afloat: true, page: 3 };

    assert.equal(isDirty(shapeOf(), state, 'page'), true);
    assert.equal(isDirty(shapeOf(), { ...state, page: '1' }, 'page'), false);
    assert.deepEqual(toQuery(shapeOf(), state), { 'filter[harbour]': 'north', afloat: '1', page: 3 });
    assert.deepEqual(toQuery(shapeOf({ urlPrefix: urlPrefixOf('boats') }), state), { 'boats.filter[harbour]': 'north', 'boats.afloat': '1', 'boats.page': 3 });
});

test('client-only keys stay out of the request', () => {
    const params = toParams(shapeOf(), { ...DEFAULTS, harbour: 'north' });

    assert.equal('cols' in params, false);
    assert.equal(params['filter[harbour]'], 'north');
    assert.equal(params.perPage, 10);
});

test('a query string is read back by the type of each default', () => {
    const values = readQuery(shapeOf(), '?filter[harbour]=south&afloat=1&page=4&tide=high');

    assert.equal(values.harbour, 'south');
    assert.equal(values.afloat, true);
    assert.equal(values.page, 4);
    assert.equal(values.sort, 'name');
    assert.equal(readQuery(shapeOf(), '', { ...DEFAULTS, sort: 'berth' }).sort, 'berth');
});

test('foreign keys of the address survive a sync', () => {
    const state = { ...DEFAULTS, harbour: 'north', page: 2 };

    assert.equal(mergeQuery(shapeOf(), '?tide=high&page=9', state), 'tide=high&filter[harbour]=north&page=2');
    assert.equal(mergeQuery(shapeOf(), '?page=9', DEFAULTS), '');
});

test('a history move is the table\'s own while only its keys differ', () => {
    const target = (url) => new URL(url, 'https://harbour.test');

    assert.equal(ownsHistoryMove(shapeOf(), '/boats?page=2&tide=high', target('/boats?tide=high')), true);
    assert.equal(ownsHistoryMove(shapeOf(), '/boats?page=2&tide=high', target('/boats?page=2&tide=low')), false);
    assert.equal(ownsHistoryMove(shapeOf(), '/boats?page=2', target('/berths?page=2')), false);
    assert.equal(ownsHistoryMove(shapeOf(), null, target('/boats')), false);
});

test('a view key ignores the order of keys and client-only keys', () => {
    const one = viewKey(shapeOf(), { ...DEFAULTS, cols: 'name' });
    const other = viewKey(shapeOf(), { ...DEFAULTS, cols: 'berth' });

    assert.equal(one, other);
    assert.notEqual(one, viewKey(shapeOf(), { ...DEFAULTS, page: 2 }));
});

test('the view cache forgets the view seen longest ago', () => {
    const cache = createViewCache([], 2);

    cache.remember('north', 1);
    cache.remember('south', 2);
    cache.remember('north', 3);
    cache.remember('east', 4);

    assert.equal(cache.get('south'), undefined);
    assert.deepEqual(cache.entries(), [['north', 3], ['east', 4]]);
});

test('fetches rows and reports loading around the request', async () => {
    const http = harbourOffice();
    const table = createDataTable({ dataUrl: '/boats', http, defaults: DEFAULTS, clientOnly: ['cols'], url: false });
    const seen = [];

    table.subscribe((state) => seen.push(state.loading));
    table.start();
    table.fetchData();
    assert.equal(table.view().loading, true);

    await settled();

    assert.equal(table.view().loading, false);
    assert.equal(table.view().rows.length, 2);
    assert.equal(table.view().meta.total, 2);
    assert.equal(http.requests[0].url, '/boats');
    assert.equal('cols' in http.requests[0].params, false);
    assert.deepEqual([seen[0], seen.at(-1)], [true, false]);
});

test('a refused request empties the rows and raises the error', async () => {
    const table = createDataTable({ dataUrl: '/boats', http: harbourOffice({ fail: true }), defaults: DEFAULTS, url: false });

    await table.fetchData();

    assert.equal(table.view().error, true);
    assert.deepEqual(table.view().rows, []);
    assert.equal(table.view().loading, false);
});

test('only the latest answer is shown', async () => {
    const waiting = [];
    const http = { get: (url, { params }) => new Promise((resolve) => waiting.push(() => resolve({ data: { data: { rows: [{ id: params.page }], meta: {} } } }))) };
    const table = createDataTable({ dataUrl: '/boats', http, defaults: DEFAULTS, url: false });

    table.goToPage(2);
    table.goToPage(3);
    waiting[1]();
    await settled();
    waiting[0]();
    await settled();

    assert.deepEqual(table.view().rows, [{ id: 3 }]);
});

test('filters count, reset and return to the first page', async () => {
    const http = harbourOffice();
    const table = createDataTable({ dataUrl: '/boats', http, defaults: DEFAULTS, filterKeys: ['harbour', 'afloat'], url: false });

    table.state.page = 4;
    table.setFilter('harbour', 'north');
    assert.equal(table.state.page, 1);
    assert.equal(table.activeFilterCount(), 1);

    table.state.afloat = true;
    assert.equal(table.activeFilterCount(), 2);

    table.resetFilters();
    assert.equal(table.activeFilterCount(), 0);
    assert.equal(table.state.harbour, '');

    const before = http.requests.length;

    table.resetFilters();
    assert.equal(http.requests.length, before);
    await settled();
});

test('sorting, paging and page size write the state and refetch', async () => {
    const http = harbourOffice();
    const table = createDataTable({ dataUrl: '/boats', http, defaults: DEFAULTS, url: false });

    table.setSort('name');
    assert.deepEqual([table.state.sort, table.state.dir], ['name', 'desc']);

    table.setSort('berth');
    assert.deepEqual([table.state.sort, table.state.dir], ['berth', 'desc']);

    table.goToPage(3);
    assert.equal(table.state.page, 3);

    table.setPerPage('50');
    assert.deepEqual([table.state.perPage, table.state.page], [50, 1]);
    assert.equal(http.requests.length, 4);
    await settled();
});

test('a view seen before paints at once while it is fetched again', async () => {
    const table = createDataTable({ dataUrl: '/boats', http: harbourOffice(), defaults: DEFAULTS, url: false });

    await table.fetchData();
    table.goToPage(2);
    await settled();
    assert.equal(table.view().rows[0].page, 2);

    table.goToPage(1);
    assert.equal(table.view().loading, true);
    assert.equal(table.view().rows[0].page, 1);
    await settled();
});

test('typing searches once after the pause, clearing searches at once', async () => {
    const http = harbourOffice();
    const table = createDataTable({ dataUrl: '/boats', http, defaults: DEFAULTS, searchDelay: 5, url: false });

    table.onSearchInput('gr');
    table.onSearchInput('grey');
    assert.equal(http.requests.length, 0);

    await new Promise((resolve) => setTimeout(resolve, 20));
    assert.equal(http.requests.length, 1);
    assert.equal(http.requests[0].params.q, 'grey');

    table.onSearchInput('grey h');
    table.clearSearch();
    assert.equal(table.state.q, '');
    assert.equal(http.requests.length, 2);

    await new Promise((resolve) => setTimeout(resolve, 20));
    assert.equal(http.requests.length, 2);
});

test('the address seeds the state, follows it and is read back on a step in history', async () => {
    globalThis.window = fakeWindow('/boats?page=3&tide=high&filter[harbour]=north');

    const http = harbourOffice();
    const table = createDataTable({ dataUrl: '/boats', http, defaults: DEFAULTS, initial: { sort: 'berth' }, filterParams: ['harbour'] });

    table.mount();
    assert.deepEqual([table.state.page, table.state.harbour, table.state.sort], [3, 'north', 'berth']);
    assert.deepEqual(window.entries.at(-1), ['replace', '/boats?tide=high&filter[harbour]=north&sort=berth&page=3']);

    table.goToPage(4);
    assert.equal(window.entries.at(-1)[0], 'push');
    assert.equal(window.location.search, '?tide=high&filter[harbour]=north&sort=berth&page=4');

    table.state.cols = 'name';
    table.syncUrl();
    assert.equal(window.entries.at(-1)[0], 'replace');

    window.location.search = '?tide=high';
    window.listeners.popstate();
    assert.deepEqual([table.state.page, table.state.harbour, table.state.sort], [1, '', 'name']);
    assert.equal(http.requests.length, 2);

    table.destroy();
    assert.equal(window.listeners.popstate, undefined);
    await settled();
});

test('the section of the page an address names stays in it', () => {
    globalThis.window = fakeWindow('/boats?page=3#berths');

    const table = createDataTable({ dataUrl: '/boats', http: harbourOffice(), defaults: DEFAULTS });

    table.mount();
    assert.deepEqual(window.entries.at(-1), ['replace', '/boats?page=3#berths']);

    table.goToPage(4);
    assert.deepEqual(window.entries.at(-1), ['push', '/boats?page=4#berths']);
});

test('a named table keeps its keys apart and leaves the address alone when told', () => {
    globalThis.window = fakeWindow('/boats?berths.page=2&page=7');

    const named = createDataTable({ dataUrl: '/berths', http: harbourOffice(), defaults: DEFAULTS, url: 'berths' });
    const silent = createDataTable({ dataUrl: '/boats', http: harbourOffice(), defaults: DEFAULTS, url: false });

    named.mount();
    silent.mount();

    assert.equal(named.state.page, 2);
    assert.equal(silent.state.page, 1);
    assert.equal(window.location.search, '?page=7&berths.page=2');
    assert.equal(window.listeners.popstate !== undefined, true);
});

test('what was on screen is handed to the host and restored from it', async () => {
    const kept = {};
    const viewState = { restored: null, register: (key, snapshot) => { kept[key] = snapshot; }, unregister: (key) => { delete kept[key]; } };
    const first = createDataTable({ dataUrl: '/boats', http: harbourOffice(), defaults: DEFAULTS, url: false, viewState });

    await first.fetchData();

    const restored = { '/boats': kept['/boats']() };
    const second = createDataTable({ dataUrl: '/boats', http: harbourOffice(), defaults: DEFAULTS, url: false, viewState: { ...viewState, restored } });

    second.start();
    assert.equal(second.view().rows.length, 2);

    second.destroy();
    assert.equal('/boats' in kept, false);
});

test('a search still waiting when the table leaves is dropped', async () => {
    const http = harbourOffice();
    const table = createDataTable({ dataUrl: '/boats', http, defaults: DEFAULTS, clientOnly: ['cols'], url: false, searchDelay: 5 });

    table.start();
    await settled();
    const before = http.requests.length;

    table.onSearchInput('heron');
    table.destroy();
    await new Promise((resolve) => setTimeout(resolve, 20));

    assert.equal(http.requests.length, before);
});

test('resetting from a click, which hands over the event, clears every filter', async () => {
    const http = harbourOffice();
    const table = createDataTable({ dataUrl: '/boats', http, defaults: DEFAULTS, filterKeys: ['harbour', 'afloat'], url: false });

    table.setFilter('harbour', 'north');
    table.resetFilters({ type: 'click' });

    assert.equal(table.state.harbour, '');
    assert.equal(table.activeFilterCount(), 0);
    await settled();
});
