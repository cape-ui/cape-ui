/**
 * How a table's state is written into requests and addresses.
 *
 * @typedef {object} TableShape
 * @property {Record<string, any>} defaults Every state key with its default value.
 * @property {string[]} clientOnly Keys kept in state and URL but never sent to the server.
 * @property {string[]} filterParams Keys transported as `filter[key]` instead of a bare `key`.
 * @property {string} urlPrefix What stands before every key of this table in the query string.
 */

export function urlPrefixOf(url) {
    return typeof url === 'string' && url !== '' ? `${url}.` : '';
}

export function isDirty(shape, state, key) {
    if (typeof shape.defaults[key] === 'boolean') {
        return state[key] !== shape.defaults[key];
    }

    return String(state[key] ?? '') !== String(shape.defaults[key] ?? '');
}

export function countDirty(shape, state, keys) {
    return keys.reduce((count, key) => count + (isDirty(shape, state, key) ? 1 : 0), 0);
}

export function paramName(shape, key) {
    return shape.filterParams.includes(key) ? `filter[${key}]` : key;
}

export function urlName(shape, key) {
    return shape.urlPrefix + paramName(shape, key);
}

export function ownedParams(shape) {
    return Object.keys(shape.defaults).map((key) => urlName(shape, key));
}

export function toQuery(shape, state) {
    const params = {};

    for (const key of Object.keys(shape.defaults)) {
        if (!isDirty(shape, state, key)) {
            continue;
        }

        params[urlName(shape, key)] = typeof shape.defaults[key] === 'boolean' ? (state[key] ? '1' : '0') : state[key];
    }

    return params;
}

export function toParams(shape, state) {
    const params = {};

    for (const key of Object.keys(shape.defaults)) {
        if (!shape.clientOnly.includes(key)) {
            params[paramName(shape, key)] = state[key];
        }
    }

    return params;
}

export function viewKey(shape, state) {
    return JSON.stringify(Object.entries(toParams(shape, state)).sort(([a], [b]) => a.localeCompare(b)));
}

function readValue(raw, fallback) {
    if (typeof fallback === 'boolean') {
        return raw === '1';
    }

    if (typeof fallback === 'number') {
        return Number(raw) || 0;
    }

    return raw;
}

/**
 * Reads a query string as table state. Absent params fall back to `fallback[key]`
 * — for popstate that's `defaults` (a step in history genuinely resets missing keys),
 * for the first mount that's the current state (server-provided `initial` wins over
 * the raw defaults so we don't clobber it).
 *
 * @param {TableShape} shape
 * @param {string} search
 * @param {Record<string, any>} fallback
 */
export function readQuery(shape, search, fallback = shape.defaults) {
    const params = new URLSearchParams(search);
    const values = {};

    for (const key of Object.keys(shape.defaults)) {
        const raw = params.get(urlName(shape, key));

        values[key] = raw === null ? fallback[key] : readValue(raw, shape.defaults[key]);
    }

    return values;
}

export function mergeQuery(shape, search, state) {
    const params = new URLSearchParams(search);

    ownedParams(shape).forEach((key) => params.delete(key));
    Object.entries(toQuery(shape, state)).forEach(([key, value]) => params.set(key, value));

    return params.toString().replace(/%5B/g, '[').replace(/%5D/g, ']');
}

export function ownsHistoryMove(shape, syncedUrl, target) {
    const [syncedPath, syncedQuery = ''] = (syncedUrl ?? '').split('?');

    if (!syncedUrl || target.pathname !== syncedPath) {
        return false;
    }

    const owned = new Set(ownedParams(shape));
    const before = new URLSearchParams(syncedQuery);
    const after = target.searchParams;

    for (const key of new Set([...before.keys(), ...after.keys()])) {
        if (!owned.has(key) && before.getAll(key).join('\u0000') !== after.getAll(key).join('\u0000')) {
            return false;
        }
    }

    return true;
}

export function queryValue(name) {
    return typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get(name);
}
