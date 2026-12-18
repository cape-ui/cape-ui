import { itemKey } from './items.js';

const SEARCH_DELAY = 200;

export function createSearch(ctx) {
    const { store, read, http } = ctx;

    let timer = null;
    let latest = 0;

    async function runSearch() {
        const { query, contents } = store.get();
        const term = query.trim();
        const request = ++latest;

        if (!term) {
            store.set({ searchResults: null });

            return;
        }

        try {
            const { data } = await http.get(read().endpoints.search, { params: { q: term, volume: contents.volume, folder: contents.folderId } });

            if (request === latest) {
                store.set({ searchResults: data.data });
            }
        } catch (error) {
            ctx.toast('danger', 'searchFailed', {}, error);
        }
    }

    function setQuery(query) {
        if (query === store.get().query) {
            return;
        }

        store.set({ query });
        clearTimeout(timer);
        timer = setTimeout(runSearch, SEARCH_DELAY);
    }

    function searchKey(event) {
        if (event.key === 'Escape') {
            setQuery('');
            event.target.blur();
        } else if (event.key === 'Enter' || event.key === 'ArrowDown') {
            event.preventDefault();
            event.target.blur();

            const first = ctx.items()[0];

            if (first) {
                ctx.select([itemKey(first)], itemKey(first));
            }
        }
    }

    return { runSearch, setQuery, searchKey, stopSearch: () => clearTimeout(timer) };
}
