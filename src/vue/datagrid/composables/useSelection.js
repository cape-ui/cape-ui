import { computed, getCurrentScope, onScopeDispose, shallowRef, toValue, unref, watch } from 'vue';
import { allOnPage, canSelectMatching, createSelection, excludedIds, isSelected, pageIdsOf, selectedIds, selectionCount, someOnPage } from '../../../core/datagrid/selection.js';
import { storeRef } from './storeRef.js';

/**
 * Row selection with two scopes.
 *
 * `page` collects the ids a user ticked. `matching` means "everything the current filter
 * answers with", which is a promise about rows that were never loaded — it therefore holds
 * the ones that were ticked *off* again instead of the ones that were ticked.
 *
 * The scope travels to the server as an intent, never as thousands of ids: read `scope`,
 * `ids` and `excludedIds` and send whatever the endpoint expects.
 *
 * @param {import('vue').Ref<Array<object>>} rows The rows currently on screen.
 * @param {{
 *   key?: string,
 *   matchedTotal?: import('vue').Ref<number>|number,
 *   filter?: import('vue').MaybeRefOrGetter<object>,
 * }} [options] `key` names the identifying field, `id` by default. `matchedTotal` is how many
 *   rows the current filter matches — usually `meta.total`; without it the `matching` scope
 *   cannot count and stays unavailable. `filter` is the search and filters the rows are asked for
 *   with: when it changes, ticked rows stay and the `matching` scope is let go of. Give it wherever
 *   `matchedTotal` is given.
 */
export function useSelection(rows, options = {}) {
    const { key = 'id', matchedTotal = null, filter = null } = options;

    const selection = createSelection({ read: () => ({ rows: rows.value, matchedTotal: unref(matchedTotal), key }) });

    const scope = storeRef(selection.store, 'scope');
    const chosen = shallowRef(selection.store.get().chosen);
    const excluded = shallowRef(selection.store.get().excluded);
    const mixed = storeRef(selection.store, 'mixed');

    const stop = selection.subscribe((state) => {
        chosen.value = state.chosen;
        excluded.value = state.excluded;
    });

    if (getCurrentScope()) {
        onScopeDispose(stop);
    }

    if (filter !== null) {
        watch(() => JSON.stringify(toValue(filter)), selection.filterChanged, { flush: 'sync' });
    }

    const matched = computed(() => Number(unref(matchedTotal) ?? 0));
    const pageIds = computed(() => pageIdsOf(rows.value, key));
    const isMatchingScope = computed(() => scope.value === 'matching');

    const reading = {
        get matching() { return isMatchingScope.value; },
        get chosen() { return chosen.value; },
        get excluded() { return excluded.value; },
        get pageIds() { return pageIds.value; },
        get matched() { return matched.value; },
        get mixed() { return mixed.value; },
    };

    const count = computed(() => selectionCount(reading));

    return {
        scope,
        isMatchingScope,
        canSelectMatching: computed(() => canSelectMatching(reading)),
        matched,
        ids: computed(() => selectedIds(reading)),
        excludedIds: computed(() => excludedIds(reading)),
        count,
        any: computed(() => count.value > 0),
        allOnPage: computed(() => allOnPage(reading)),
        someOnPage: computed(() => someOnPage(reading)),
        has: (id) => isSelected(reading, id),
        set: selection.set,
        toggle: selection.toggle,
        togglePage: selection.togglePage,
        selectMatching: selection.selectMatching,
        selectPage: selection.selectPage,
        remove: selection.remove,
        clear: selection.clear,
        filterChanged: selection.filterChanged,
    };
}
