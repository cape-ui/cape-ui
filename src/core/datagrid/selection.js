import { createStore } from '../state/store.js';

/**
 * What the selection functions read.
 *
 * @typedef {object} SelectionReading
 * @property {boolean} matching The scope is `matching` rather than `page`.
 * @property {Set<any>} chosen The ids ticked in the `page` scope.
 * @property {Set<any>} excluded The ids ticked off again in the `matching` scope.
 * @property {any[]} pageIds The ids of the rows on screen.
 * @property {number} matched How many rows the current filter matches.
 * @property {boolean} mixed Some of the ticked rows were ticked under another filter.
 */

export function pageIdsOf(rows, key) {
    return (rows ?? []).map((row) => row[key]);
}

/**
 * Offering the wider scope is pointless while a page already holds every match, and it would drop
 * rows ticked under another filter without a word.
 */
export function canSelectMatching(reading) {
    return reading.matched > reading.pageIds.length && !reading.mixed;
}

export function selectedIds(reading) {
    return reading.matching ? [] : [...reading.chosen];
}

export function excludedIds(reading) {
    return reading.matching ? [...reading.excluded] : [];
}

export function selectionCount(reading) {
    return reading.matching ? Math.max(0, reading.matched - reading.excluded.size) : reading.chosen.size;
}

export function allOnPage(reading) {
    if (reading.pageIds.length === 0) {
        return false;
    }

    return reading.matching
        ? reading.pageIds.every((id) => !reading.excluded.has(id))
        : reading.pageIds.every((id) => reading.chosen.has(id));
}

export function someOnPage(reading) {
    if (allOnPage(reading)) {
        return false;
    }

    return reading.matching
        ? reading.pageIds.some((id) => !reading.excluded.has(id))
        : reading.pageIds.some((id) => reading.chosen.has(id));
}

export function isSelected(reading, id) {
    return reading.matching ? !reading.excluded.has(id) : reading.chosen.has(id);
}

/**
 * Row selection with two scopes, free of any framework.
 *
 * `read` returns `rows` (the rows currently on screen), `matchedTotal` (how many rows the
 * current filter matches) and `key` (the identifying field, `id` by default).
 *
 * @param {{read: () => {rows: object[], matchedTotal?: number|null, key?: string}}} host
 */
export function createSelection({ read }) {
    const store = createStore({ scope: 'page', chosen: new Set(), excluded: new Set(), mixed: false });

    function reading() {
        const { rows, matchedTotal = null, key = 'id' } = read();
        const { scope, chosen, excluded, mixed } = store.get();

        return { matching: scope === 'matching', chosen, excluded, mixed, pageIds: pageIdsOf(rows, key), matched: Number(matchedTotal ?? 0) };
    }

    function write(target, mutate) {
        const next = new Set(store.get()[target]);
        mutate(next);
        store.set({ [target]: next, ...(target === 'chosen' && next.size === 0 ? { mixed: false } : {}) });
    }

    function has(id) {
        return isSelected(reading(), id);
    }

    function set(id, on) {
        if (reading().matching) {
            write('excluded', (next) => (on ? next.delete(id) : next.add(id)));

            return;
        }

        write('chosen', (next) => (on ? next.add(id) : next.delete(id)));
    }

    function toggle(id) {
        set(id, !has(id));
    }

    /**
     * The header box always speaks about the page it sits above: in the wider scope, emptying
     * it means letting go of everything rather than excluding one page of an unseen set.
     */
    function togglePage() {
        const current = reading();

        if (current.matching) {
            allOnPage(current) ? clear() : write('excluded', (next) => current.pageIds.forEach((id) => next.delete(id)));

            return;
        }

        const clearing = allOnPage(current);

        write('chosen', (next) => current.pageIds.forEach((id) => (clearing ? next.delete(id) : next.add(id))));
    }

    function selectMatching() {
        store.set({ scope: 'matching', excluded: new Set(), chosen: new Set(), mixed: false });
    }

    function selectPage() {
        store.set({ scope: 'page', excluded: new Set(), chosen: new Set(reading().pageIds), mixed: false });
    }

    function remove(id) {
        set(id, false);
    }

    function clear() {
        store.set({ scope: 'page', chosen: new Set(), excluded: new Set(), mixed: false });
    }

    /**
     * To be called when the rows are filtered another way. Rows ticked one by one stay ticked;
     * "everything the filter finds" is let go of, because it would now mean other rows.
     */
    function filterChanged() {
        const current = reading();

        if (current.matching) {
            clear();
        } else if (current.chosen.size > 0) {
            store.set({ mixed: true });
        }
    }

    function view() {
        const current = reading();
        const count = selectionCount(current);

        return {
            scope: store.get().scope,
            isMatchingScope: current.matching,
            canSelectMatching: canSelectMatching(current),
            matched: current.matched,
            ids: selectedIds(current),
            excludedIds: excludedIds(current),
            count,
            any: count > 0,
            allOnPage: allOnPage(current),
            someOnPage: someOnPage(current),
        };
    }

    return { store, view, subscribe: store.subscribe, has, set, toggle, togglePage, selectMatching, selectPage, remove, clear, filterChanged };
}
