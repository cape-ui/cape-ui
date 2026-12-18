import { computed, getCurrentScope, onScopeDispose, ref, watch } from 'vue';
import { createOptionSearch, filterOptions, normalizeOptions } from '../../core/selects/optionSearch.js';

/**
 * The searchable list behind a select. It normalises what the caller offers, filters and ranks
 * it against the query, keeps the parents of a match in a tree, and asks the server for options
 * while typing when the caller hands over `fetchOptions`.
 *
 * `settings` is read reactively, so a component passes its props. It needs `options`,
 * `fetchOptions`, `fetchDelay`, `searchValues`, `maxOptions` and `keepAncestors`.
 */
export function useOptionSearch(settings, query) {
    const search = createOptionSearch({ read: () => settings });
    const remoteOptions = ref(null);
    const loadingOptions = ref(false);

    const stop = search.store.subscribe((state) => {
        remoteOptions.value = state.remoteOptions;
        loadingOptions.value = state.loading;
    });

    if (getCurrentScope()) {
        onScopeDispose(stop);
    }

    const normalizedOptions = computed(() => normalizeOptions(settings.options));

    /** Everything a value could be looked up in: the offered list plus what the server sent. */
    const known = computed(() => [...normalizedOptions.value, ...(remoteOptions.value ?? [])]);

    const filtered = computed(() => filterOptions(normalizedOptions.value, remoteOptions.value, query.value, settings));

    watch(query, (value) => search.search(value));

    return { normalize: normalizeOptions, normalizedOptions, remoteOptions, loadingOptions, known, filtered, reset: search.reset };
}
