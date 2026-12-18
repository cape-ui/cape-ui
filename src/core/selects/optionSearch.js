import { createStore } from '../state/store.js';

export function normalizeOptions(raw) {
    if (Array.isArray(raw)) {
        return raw.map((option) => ({ ...option }));
    }

    return Object.entries(raw ?? {}).map(([value, label]) => ({ value, label }));
}

// A bare substring hit ranks last, or a typed-out code sits below every name containing it.
function rank(option, query) {
    const value = String(option.value).toLowerCase();
    const label = String(option.label).toLowerCase();

    if (value === query) {
        return 0;
    }

    if (label === query) {
        return 1;
    }

    if (label.startsWith(query)) {
        return 2;
    }

    return value.startsWith(query) ? 3 : 4;
}

/**
 * Every match, plus the entry each one sits under — found by walking back to the nearest
 * shallower entry, since a flat list in tree order is all the depth tells us.
 */
function withAncestors(options, hit) {
    const keep = new Set();

    options.forEach((option, index) => {
        if (!hit(option)) {
            return;
        }

        keep.add(index);

        let depth = Number(option.depth ?? 0);

        for (let above = index - 1; above >= 0 && depth > 0; above--) {
            const found = Number(options[above].depth ?? 0);

            if (found < depth) {
                keep.add(above);
                depth = found;
            }
        }
    });

    return [...keep].sort((a, b) => a - b).map((index) => options[index]);
}

/**
 * What a list shows for a query. `settings` needs `fetchOptions`, `searchValues`, `maxOptions`
 * and `keepAncestors`; `remote` is what the server last sent, or null.
 */
export function filterOptions(options, remote, query, settings) {
    const typed = query.trim().toLowerCase();
    const cap = settings.maxOptions > 0 ? settings.maxOptions : Infinity;

    // A remote source has already filtered server-side.
    if (settings.fetchOptions && typed !== '') {
        return (remote ?? []).slice(0, cap);
    }

    if (!typed) {
        return options.slice(0, cap);
    }

    const hit = (option) => String(option.label).toLowerCase().includes(typed)
        || (settings.searchValues && String(option.value).toLowerCase().includes(typed));

    if (!settings.keepAncestors) {
        // Ranked before the cap, or an exact match past the last shown entry is cut off.
        return options
            .filter(hit)
            .sort((a, b) => rank(a, typed) - rank(b, typed))
            .slice(0, cap);
    }

    return withAncestors(options, hit).slice(0, cap);
}

/**
 * Asks the server for options while typing. `read` returns the current `fetchOptions` and
 * `fetchDelay`; the store holds `remoteOptions` and `loading`.
 */
export function createOptionSearch({ read }) {
    const store = createStore({ remoteOptions: null, loading: false });

    let fetchId = 0;
    let fetchTimer = null;

    function reset() {
        clearTimeout(fetchTimer);
        fetchId++;
        store.set({ remoteOptions: null, loading: false });
    }

    function search(query) {
        const settings = read();

        if (!settings.fetchOptions) {
            return;
        }

        clearTimeout(fetchTimer);
        const typed = query.trim();

        if (typed === '') {
            store.set({ remoteOptions: null, loading: false });

            return;
        }

        store.set({ loading: true });
        fetchTimer = setTimeout(async () => {
            const id = ++fetchId;

            try {
                const result = await settings.fetchOptions(typed);

                if (id === fetchId) {
                    store.set({ remoteOptions: normalizeOptions(result) });
                }
            } catch (error) {
                if (id === fetchId) {
                    store.set({ remoteOptions: [] });
                }
            } finally {
                if (id === fetchId) {
                    store.set({ loading: false });
                }
            }
        }, settings.fetchDelay);
    }

    return { store, search, reset };
}
