import { computed, getCurrentInstance, getCurrentScope, onMounted, onScopeDispose, reactive } from 'vue';
import { inBrowser, isHydrating } from '../../composables/useHydration.js';
import { createDataTable } from '../../../core/datagrid/dataTable.js';
import { httpClient } from '../../../core/http/client.js';
import { useHttpClient } from '../../context/http.js';
import { useViewState } from '../../context/viewState.js';
import { storeRef } from './storeRef.js';

/**
 * Server-driven table state: fetching, sorting, filtering, pagination and URL sync.
 *
 * The shape of a table is described entirely by `defaults`. Every key becomes part
 * of the reactive state, is sent to the server, and is mirrored into the query
 * string whenever it differs from its default.
 *
 * @param {string} dataUrl Endpoint returning `{ data: { rows, meta, ... } }`.
 * @param {object} options
 * @param {Record<string, any>} options.defaults Every state key with its default value.
 * @param {Record<string, any>} [options.initial] Server-provided starting state.
 * @param {string[]} [options.clientOnly] Keys kept in state and URL but never sent to the server.
 *   Mutating such a key does not need a refetch; call the returned `syncUrl()` to mirror it
 *   into the query string.
 * @param {string[]} [options.filterKeys] Keys counted by `activeFilterCount` and cleared by `resetFilters`.
 * @param {string[]} [options.filterParams] Keys transported as `filter[key]` instead of a bare
 *   `key`, both in the query string and towards the server. Keys left out stay bare, which
 *   suits view state such as `sort`, `page` or `perPage`.
 * A state change that refetches becomes its own history entry, so the browser's back
 * button walks through filters, sorting and pages; going back re-reads the query string
 * and refetches. Typing in the search box replaces the entry instead of adding one per
 * pause, and so does any bare `syncUrl()` call.
 *
 * @param {boolean|string} [options.url] `true` mirrors the state into the query string under
 *   the bare keys. A name prefixes them (`orders.q`, `orders.page`), so two tables on one page
 *   each keep their own; `false` leaves the address bar alone.
 * @param {string} [options.searchKey] State key driven by `onSearchInput`.
 * @param {number} [options.searchDelay] Debounce for `onSearchInput`, in milliseconds.
 * @param {{ get: Function }} [options.http] Request client; defaults to the one the application provided.
 */
export function useDataTable(dataUrl, options = {}) {
    const { http = null, restore = true } = options;
    const mounted = Boolean(getCurrentInstance());

    const table = createDataTable({
        ...options,
        dataUrl,
        http: http ?? (mounted ? useHttpClient() : httpClient),
        viewState: restore && mounted ? useViewState() : null,
        observe: reactive,
    });

    const payload = storeRef(table.store, 'payload');
    const rows = storeRef(table.store, 'rows');
    const meta = storeRef(table.store, 'meta');
    const loading = storeRef(table.store, 'loading');
    const error = storeRef(table.store, 'error');

    table.listen();

    // Markup rendered on the server knows no query string, so a hydrating table adopts it only once that markup is taken over.
    if (inBrowser && isHydrating()) {
        onMounted(table.start);
    } else {
        table.start();
    }

    // A table made outside a component still lets go of the address once the scope it was made in ends.
    if (getCurrentScope()) {
        onScopeDispose(table.destroy);
    }

    return {
        state: table.state,
        payload,
        rows,
        meta,
        loading,
        error,
        activeFilterCount: computed(() => table.activeFilterCount()),
        fetchData: table.fetchData,
        reload: table.reload,
        syncUrl: table.syncUrl,
        onSearchInput: table.onSearchInput,
        clearSearch: table.clearSearch,
        setFilter: table.setFilter,
        resetFilters: table.resetFilters,
        setSort: table.setSort,
        goToPage: table.goToPage,
        setPerPage: table.setPerPage,
    };
}
