import { computed, shallowRef } from 'vue';
import { columnSpan, createColumnPicker, sameColumns, shownColumnKeys, visibleColumns } from '../../../core/datagrid/columns.js';
import { queryValue, urlPrefixOf } from '../../../core/datagrid/tableQuery.js';
import { inBrowser, isHydrating } from '../../composables/useHydration.js';

export { columnDeviationsFromDefaults, defaultColumnKeys, resolveColumnKeys, sameColumns, visibleColumnKeys } from '../../../core/datagrid/columns.js';

/**
 * The column choice of one table: what a fresh table shows, what this person opens with, and
 * what the `ColumnPicker` reads and writes.
 *
 * It is created before `useDataTable`, because the table's defaults and first state come from
 * it, and connected to the table afterwards.
 *
 * @param {Array<{ key: string, default?: boolean, locked?: boolean, span?: number }>} columns The registry.
 * @param {object} [options]
 * @param {string} [options.remembered] The person's stored choice, as deviations from the defaults.
 * @param {(deviations: string) => void} [options.remember] Stores a new choice.
 * @param {string} [options.stateKey] The state key holding the visible keys, `cols` by default.
 * @param {string|null} [options.shared] A choice that arrived by link; the current URL's `cols` when omitted.
 * @param {boolean|string} [options.url] The table's `url` option, so a named table reads its own `cols` from the URL.
 */
export function useColumnPicker(columns, options = {}) {
    const { stateKey = 'cols', url = true } = options;
    // While taking over markup from the server, which knows no query string, a choice by link arrives with the table once it is mounted.
    const shared = options.shared !== undefined ? options.shared : inBrowser && isHydrating() ? null : queryValue(urlPrefixOf(url) + stateKey);
    const picker = createColumnPicker(columns, { ...options, stateKey, shared });

    const table = shallowRef(null);

    const keys = computed(() => shownColumnKeys(columns, table.value, stateKey, picker.startValue));
    const visible = computed(() => visibleColumns(columns, keys.value));
    const span = computed(() => columnSpan(visible.value));
    const changed = computed(() => !sameColumns(keys.value, picker.defaults));

    function connect(dataTable) {
        table.value = dataTable;
        picker.connect(dataTable);
    }

    return {
        columns,
        defaultValue: picker.defaultValue,
        startValue: picker.startValue,
        keys,
        visible,
        span,
        changed,
        connect,
        set: picker.set,
        reset: picker.reset,
    };
}
