import { httpClient } from '../http/client.js';
import { createStore } from '../state/store.js';
import { nextSort } from './sorting.js';
import { countDirty, isDirty, mergeQuery, ownsHistoryMove, readQuery, toParams, urlPrefixOf, viewKey } from './tableQuery.js';
import { createViewCache } from './viewCache.js';

/**
 * Server-driven table state, free of any framework: fetching, sorting, filtering, pagination
 * and URL sync.
 *
 * The shape of a table is described entirely by `defaults`. Every key becomes part of the
 * state, is sent to the server, and is mirrored into the query string whenever it differs
 * from its default.
 *
 * `state` is a record the host and the application write to directly; `observe` lets a
 * framework wrap it so those writes are seen. What the server answered lives in `store`:
 * `payload`, `rows`, `meta`, `loading` and `error`.
 *
 * `viewState` is the host's keeper of table state across page swaps: `restored`, `register`,
 * `unregister`, `navigateEvent` and `historyState`.
 *
 * @param {object} host
 * @param {string} host.dataUrl Endpoint returning `{ data: { rows, meta, ... } }`.
 * @param {{ get: Function }} [host.http] Request client; the library's own when omitted.
 * @param {Record<string, any>} [host.defaults] Every state key with its default value.
 * @param {Record<string, any>} [host.initial] Server-provided starting state.
 * @param {string[]} [host.clientOnly] Keys kept in state and URL but never sent to the server.
 * @param {string[]} [host.filterKeys] Keys counted by `activeFilterCount` and cleared by `resetFilters`.
 * @param {string[]} [host.filterParams] Keys transported as `filter[key]` instead of a bare `key`.
 * @param {boolean|string} [host.url] `true` mirrors the state into the query string, a name prefixes its keys, `false` leaves the address alone.
 * @param {string} [host.searchKey] State key driven by `onSearchInput`.
 * @param {number} [host.searchDelay] Debounce for `onSearchInput`, in milliseconds.
 * @param {object|null} [host.viewState]
 * @param {(record: object) => object} [host.observe]
 */
export function createDataTable(host) {
    const {
        dataUrl,
        http = httpClient,
        defaults = {},
        initial = {},
        clientOnly = [],
        filterKeys = [],
        filterParams = [],
        searchKey = 'q',
        searchDelay = 350,
        url = true,
        viewState = null,
        observe = (record) => record,
    } = host;

    const mirrorsUrl = url !== false;
    const shape = { defaults, clientOnly, filterParams, urlPrefix: urlPrefixOf(url) };
    const navigateEvent = viewState?.navigateEvent ?? null;

    const state = observe({ ...defaults, ...(initial ?? {}) });
    const store = createStore({ payload: {}, rows: [], meta: {}, loading: false, error: false });
    const views = createViewCache(viewState?.restored?.[dataUrl]?.views ?? []);

    let shownKey = null;
    let requestId = 0;
    let searchTimer = null;
    let syncedUrl = null;
    let listening = false;

    viewState?.register(dataUrl, () => ({ views: views.entries() }));

    // Stale-while-revalidate per view: a tab, page or filter seen before paints at once and the fetch replaces it in place.
    // The view already on screen is never painted over, so a row the view changed in place does not flash back.
    function recallView() {
        const key = viewKey(shape, state);
        const seen = key === shownKey ? null : views.get(key);
        shownKey = key;

        if (!seen) {
            return;
        }

        store.set({ rows: seen.rows, meta: seen.meta, payload: seen.payload });
    }

    function rememberView() {
        const { rows, meta, payload } = store.get();

        views.remember(viewKey(shape, state), { rows, meta, payload });
    }

    function syncUrl({ push = false } = {}) {
        if (!mirrorsUrl) {
            return;
        }

        const qs = mergeQuery(shape, window.location.search, state);
        const path = window.location.pathname;
        const query = qs ? `?${qs}` : '';
        const address = path + query + window.location.hash;
        syncedUrl = path + query;

        // The host router's state travels along, so a back step into this entry from another page can still restore the page.
        const entry = historyState(address);

        if (push && syncedUrl !== path + window.location.search) {
            window.history.pushState(entry, '', address);

            return;
        }

        window.history.replaceState(entry, '', address);
    }

    function historyState(address) {
        const current = window.history.state;

        return viewState?.historyState ? viewState.historyState(address, current) : current;
    }

    function onNavigate(event) {
        if (event.detail?.history && event.detail.url && ownsHistoryMove(shape, syncedUrl, new URL(event.detail.url, window.location.origin))) {
            event.preventDefault();
        }
    }

    function applyQuery(fallback = defaults) {
        const values = readQuery(shape, window.location.search, fallback);

        for (const key of Object.keys(defaults)) {
            state[key] = values[key];
        }
    }

    // The URL is the source of truth for a shareable view. Server-side `initial` seeds
    // state; on mount, any query string parameter takes over so a reload restores exactly
    // what the shared link showed.
    function adoptUrl() {
        if (mirrorsUrl && window.location?.search) {
            applyQuery({ ...state });
        }

        syncUrl();
        recallView();
    }

    function start() {
        if (typeof window === 'undefined') {
            recallView();

            return;
        }

        adoptUrl();
    }

    function onPopState() {
        applyQuery();
        syncedUrl = window.location.pathname + window.location.search;
        fetchData();
    }

    function listen() {
        if (typeof window === 'undefined' || !mirrorsUrl || listening) {
            return;
        }

        listening = true;
        window.addEventListener('popstate', onPopState);

        if (navigateEvent) {
            document.addEventListener(navigateEvent, onNavigate);
        }
    }

    function mount() {
        listen();
        start();
    }

    function destroy() {
        clearTimeout(searchTimer);
        viewState?.unregister(dataUrl);

        if (!listening) {
            return;
        }

        listening = false;
        window.removeEventListener('popstate', onPopState);

        if (navigateEvent) {
            document.removeEventListener(navigateEvent, onNavigate);
        }
    }

    async function fetchData() {
        const id = ++requestId;
        store.set({ loading: true, error: false });
        recallView();

        try {
            const { data } = await http.get(dataUrl, { params: toParams(shape, state) });

            if (id !== requestId) {
                return;
            }

            const body = data?.data ?? {};
            store.set({ payload: body, rows: body.rows ?? [], meta: body.meta ?? {} });
            rememberView();
        } catch (e) {
            if (id === requestId) {
                store.set({ error: true, rows: [] });
            }
        } finally {
            if (id === requestId) {
                store.set({ loading: false });
            }
        }
    }

    function reload({ resetPage = false, push = true } = {}) {
        if (resetPage) {
            state.page = 1;
        }

        syncUrl({ push });
        fetchData();
    }

    function onSearchInput(value) {
        state[searchKey] = value;
        clearTimeout(searchTimer);
        // Every pause while typing would otherwise become its own history entry.
        searchTimer = setTimeout(() => reload({ resetPage: true, push: false }), searchDelay);
    }

    function clearSearch() {
        clearTimeout(searchTimer);
        state[searchKey] = defaults[searchKey] ?? '';
        reload({ resetPage: true });
    }

    function setFilter(key, value) {
        state[key] = value;
        reload({ resetPage: true });
    }

    function resetFilters(keys) {
        let changed = false;

        // Used as a click handler it is handed the event, which names no keys.
        for (const key of Array.isArray(keys) ? keys : filterKeys) {
            if (isDirty(shape, state, key)) {
                state[key] = defaults[key];
                changed = true;
            }
        }

        if (changed) {
            reload({ resetPage: true });
        }
    }

    function activeFilterCount() {
        return countDirty(shape, state, filterKeys);
    }

    function setSort(field) {
        Object.assign(state, nextSort(state, field));
        reload({ resetPage: true });
    }

    function goToPage(page) {
        state.page = page;
        reload();
    }

    function setPerPage(perPage) {
        state.perPage = Number(perPage);
        reload({ resetPage: true });
    }

    function view() {
        return { ...store.get(), state, activeFilterCount: activeFilterCount() };
    }

    return {
        state,
        store,
        view,
        subscribe: store.subscribe,
        mount,
        listen,
        start,
        destroy,
        activeFilterCount,
        fetchData,
        reload,
        syncUrl,
        onSearchInput,
        clearSearch,
        setFilter,
        resetFilters,
        setSort,
        goToPage,
        setPerPage,
    };
}
