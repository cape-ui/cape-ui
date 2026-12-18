import { createReactions } from '../state/reactions.js';
import { createStore } from '../state/store.js';

// Room kept above the target, so it does not end up flush with the edge or behind a sticky header.
const SCROLL_MARGIN = 12;

// How long a page asked for waits for its load to start before it is forgotten.
const PENDING_FOR = 2000;

/**
 * A window of fixed size that slides rather than grows: at the ends it shifts inward
 * instead of shrinking, so the row of numbers never changes width mid-browse.
 */
export function pageWindow(currentPage, lastPage, count) {
    const size = Math.min(count, lastPage);
    const half = Math.floor(size / 2);
    const from = Math.min(Math.max(1, currentPage - half), lastPage - size + 1);

    return Array.from({ length: size }, (_, i) => from + i);
}

export function pageChoices(lastPage) {
    return Array.from({ length: lastPage }, (_, i) => ({ value: i + 1, label: String(i + 1) }));
}

export function scrollTopFor(top, scrollY, margin) {
    return top < margin ? scrollY + top - margin : null;
}

/**
 * The behaviour of a pagination bar, free of any framework.
 *
 * `read` returns the current settings: `meta`, `pageCount`, `narrowPageCount` and `scroll`.
 * `emit` reports `page-change`. `elements.scrollTarget` returns the element a page change brings
 * back on screen. `narrowPages` of the view are those of `pages` that stay where room is short, so
 * a stylesheet can drop the others by the width of the bar itself.
 *
 * @param {{read: () => object, emit: (name: string, payload: any) => void, elements?: {scrollTarget?: () => Element|null}}} host
 */
export function createPagination({ read, emit, elements = {} }) {
    const store = createStore({ pendingPage: null });

    let pendingTimer = null;

    function destroy() {
        clearTimeout(pendingTimer);
    }

    function view() {
        const settings = read();
        const { pendingPage } = store.get();
        const currentPage = settings.meta.page ?? 1;
        const lastPage = settings.meta.lastPage ?? 1;

        return {
            currentPage,
            lastPage,
            total: Number(settings.meta.total ?? 0),
            pendingPage,
            pages: pageWindow(currentPage, lastPage, settings.pageCount),
            narrowPages: pageWindow(currentPage, lastPage, Math.min(settings.narrowPageCount, settings.pageCount)),
        };
    }

    function goToPage(page) {
        store.set({ pendingPage: page });
        emit('page-change', page);
        bringIntoView();
        clearTimeout(pendingTimer);
        pendingTimer = setTimeout(forgetUnanswered, PENDING_FOR);
    }

    // A page nothing loads for would otherwise carry the spinner of the next unrelated load.
    function forgetUnanswered() {
        if (!read().loading) {
            store.set({ pendingPage: null });
        }
    }

    function bringIntoView() {
        const { scroll } = read();

        if (scroll === false || typeof window === 'undefined') {
            return;
        }

        if (scroll === 'page') {
            window.scrollTo({ top: 0 });

            return;
        }

        const target = elements.scrollTarget?.();

        if (!target?.getBoundingClientRect) {
            return;
        }

        const margin = (parseFloat(getComputedStyle(target).getPropertyValue('--table-float-top')) || 0) + SCROLL_MARGIN;
        const top = scrollTopFor(target.getBoundingClientRect().top, window.scrollY, margin);

        if (top !== null) {
            window.scrollTo({ top });
        }
    }

    // The pending page is what the reader asked for; once the answer is in, the row itself says
    // which page it is on.
    function loadingChanged(busy) {
        if (!busy) {
            store.set({ pendingPage: null });
        }
    }

    const reactions = createReactions();

    reactions.onSetting(() => read().loading, loadingChanged);

    return { view, subscribe: store.subscribe, destroy, observed: reactions.observed, sync: reactions.sync, goToPage };
}
