import { createStore } from '../state/store.js';

const SWITCHED_OFF = '-';

function keyList(value) {
    return String(value || '')
        .split(',')
        .map((key) => key.trim())
        .filter(Boolean);
}

/** The keys a column registry shows by default, in registry order. */
export function defaultColumnKeys(columns) {
    return columns.filter((column) => column.default).map((column) => column.key);
}

/** The keys asked for, in registry order, locked columns always included. Empty asks for the defaults. */
export function resolveColumnKeys(columns, wanted) {
    const asked = new Set(keyList(wanted));

    if (asked.size === 0) {
        return defaultColumnKeys(columns);
    }

    return columns.filter((column) => column.locked || asked.has(column.key)).map((column) => column.key);
}

/** A choice written as its deviations from the defaults: `key` switched on, `-key` switched off. */
export function columnDeviationsFromDefaults(columns, visible) {
    const shown = new Set(visible);

    return columns
        .filter((column) => !column.locked && Boolean(column.default) !== shown.has(column.key))
        .map((column) => (shown.has(column.key) ? column.key : SWITCHED_OFF + column.key))
        .join(',');
}

/**
 * The keys a stored choice shows; a column added since follows its default. A choice that names a
 * default column without the off mark was stored as the full list, and is read as exactly that.
 */
export function visibleColumnKeys(columns, deviations) {
    const entries = keyList(deviations);
    const defaults = new Set(defaultColumnKeys(columns));

    if (entries.some((key) => !key.startsWith(SWITCHED_OFF) && defaults.has(key))) {
        return resolveColumnKeys(columns, entries.join(','));
    }

    const switchedOff = new Set(entries.filter((key) => key.startsWith(SWITCHED_OFF)).map((key) => key.slice(1)));
    const switchedOn = new Set(entries.filter((key) => !key.startsWith(SWITCHED_OFF)));

    return columns
        .filter((column) => column.locked || switchedOn.has(column.key) || (column.default && !switchedOff.has(column.key)))
        .map((column) => column.key);
}

export function sameColumns(a, b) {
    return a.length === b.length && a.every((key, index) => key === b[index]);
}

export function shownColumnKeys(columns, table, stateKey, start) {
    return resolveColumnKeys(columns, table ? table.state[stateKey] : start);
}

export function visibleColumns(columns, keys) {
    const shown = new Set(keys);

    return columns.filter((column) => shown.has(column.key));
}

export function columnSpan(visible) {
    return visible.reduce((sum, column) => sum + (column.span ?? 1), 0);
}

export function shownColumnCount(columns, visible) {
    return visibleColumns(columns, visible).length;
}

export function toggledColumnKeys(columns, visible, column) {
    if (column.locked) {
        return null;
    }

    const chosen = new Set(visible);

    return columns
        .filter((candidate) => (candidate.key === column.key ? !chosen.has(column.key) : chosen.has(candidate.key)))
        .map((candidate) => candidate.key);
}

/**
 * The column choice of one table, free of any framework: what a fresh table shows, what this
 * person opens with, and what a column picker reads and writes.
 *
 * `shared` is a choice that arrived by link, null when there is none. `connect` hands over the
 * table whose `state[stateKey]` holds the visible keys and whose `syncUrl` mirrors them.
 *
 * @param {Array<{ key: string, default?: boolean, locked?: boolean, span?: number }>} columns The registry.
 * @param {{ remembered?: string, remember?: ((deviations: string) => void)|null, stateKey?: string, shared?: string|null }} [options]
 */
export function createColumnPicker(columns, options = {}) {
    const { remembered = '', remember = null, stateKey = 'cols', shared = null } = options;

    const defaults = defaultColumnKeys(columns);
    const start = shared === null ? visibleColumnKeys(columns, remembered) : resolveColumnKeys(columns, shared);
    const store = createStore({ table: null });

    function keys() {
        return shownColumnKeys(columns, store.get().table, stateKey, start.join(','));
    }

    function view() {
        const shown = keys();
        const visible = visibleColumns(columns, shown);

        return { keys: shown, visible, span: columnSpan(visible), changed: !sameColumns(shown, defaults) };
    }

    function connect(table) {
        store.set({ table });
    }

    function set(next) {
        const chosen = resolveColumnKeys(columns, next.join(','));
        const { table } = store.get();

        table.state[stateKey] = chosen.join(',');
        table.syncUrl?.();
        remember?.(columnDeviationsFromDefaults(columns, chosen));
    }

    function reset() {
        set(defaults);
    }

    return { store, view, subscribe: store.subscribe, columns, stateKey, defaults, defaultValue: defaults.join(','), startValue: start.join(','), connect, set, reset };
}
