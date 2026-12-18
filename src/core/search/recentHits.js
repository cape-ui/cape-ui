import { createStore } from '../state/store.js';

export function rememberHit(entries, entry, sameAs, limit) {
    return [entry, ...entries.filter((other) => !sameAs(other))].slice(0, limit);
}

function readStored(key) {
    if (typeof window === 'undefined') {
        return [];
    }

    try {
        const stored = JSON.parse(window.localStorage.getItem(key) ?? '[]');

        return Array.isArray(stored) ? stored : [];
    } catch {
        return [];
    }
}

function createBrowserRecentHits(key, limit) {
    let entries = readStored(key);

    const store = createStore(shown());

    function shown() {
        return {
            hits: entries.map((entry) => entry.hit),
            icons: Object.fromEntries(entries.filter((entry) => entry.icon).map((entry) => [entry.hit.icon, entry.icon])),
        };
    }

    function remember(hit, icon) {
        entries = rememberHit(entries, { hit, icon: icon ?? null }, (entry) => entry.hit.url === hit.url, limit);
        store.set(shown());

        try {
            window.localStorage.setItem(key, JSON.stringify(entries));
        } catch {
            // Storage can be full or disabled; the search keeps working without recents.
        }
    }

    return { store, remember, load: () => {} };
}

function createServerRecentHits(url, limit, http) {
    const store = createStore({ hits: [], icons: {} });

    function load(recent) {
        store.set({ hits: recent ?? [] });
    }

    function remember(hit) {
        store.set({ hits: rememberHit(store.get().hits, hit, (entry) => entry.url === hit.url, limit) });

        // Sent while the browser is already leaving, so it has to outlive the page.
        http.send(url, 'POST', hit, { keepalive: true }).catch(() => {});
    }

    return { store, remember, load };
}

export function createRecentHits(key, limit, url, http) {
    return url ? createServerRecentHits(url, limit, http) : createBrowserRecentHits(key, limit);
}
