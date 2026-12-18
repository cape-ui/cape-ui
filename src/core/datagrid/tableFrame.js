import { createStore } from '../state/store.js';

/** A bar is worth floating only while enough of the table is still on screen to serve. */
const MIN_VISIBLE = 120;

/** Never worth scrolling in: below this a fixed height shows less than it hides. */
const MIN_FIT_HEIGHT = 240;

const LEAVE_MS = 160;

export function declaredOffset(styles, name, fallback) {
    const declared = Number.parseFloat(styles.getPropertyValue(name));

    return Number.isFinite(declared) ? declared : fallback;
}

export function hasFixedHeight(fixedHeight) {
    return fixedHeight !== false && fixedHeight !== '';
}

export function fitStyle(fixedHeight, measuredHeight) {
    if (!hasFixedHeight(fixedHeight)) {
        return {};
    }

    if (fixedHeight === true) {
        return measuredHeight === null ? {} : { height: `${measuredHeight}px` };
    }

    return { height: typeof fixedHeight === 'number' ? `${fixedHeight}px` : fixedHeight };
}

export function fitHeight(viewportHeight, top, gap) {
    return Math.max(MIN_FIT_HEIGHT, viewportHeight - top - gap);
}

// A bar with nothing in it has nothing to keep on screen — a table without pagination
// renders no footer, and lifting the empty strip would put a blank pill over the rows.
export function toolbarLifts(box, top, barHeight) {
    return barHeight > 0 && box.top < top && box.bottom > top + barHeight + MIN_VISIBLE;
}

export function footerLifts(box, bottom, barHeight) {
    return barHeight > 0 && box.bottom > bottom && box.top < bottom - barHeight - MIN_VISIBLE;
}

/**
 * The behaviour of a data table's frame, free of any framework: a height of its own with rows
 * that scroll inside it, and a toolbar and pagination that lift off and hover over the rows.
 *
 * `read` returns the current settings: `mode`, `fixedHeight`, `floatingToolbar`,
 * `floatingFooter`, `floatingBreakpoint`, `floatTopOffset`, `floatBottomOffset` and
 * `pageScroll`. `emit` reports `page-change`. `elements` returns the rendered `card`,
 * `toolbar`, `footer` and `body`.
 *
 * @param {{read: () => object, emit: (name: string, payload: any) => void, elements?: {card?: () => HTMLElement|null, toolbar?: () => HTMLElement|null, footer?: () => HTMLElement|null, body?: () => HTMLElement|null}}} host
 */
export function createTableFrame({ read, emit, elements = {} }) {
    const store = createStore({
        toolbarUp: false,
        toolbarLeaving: false,
        footerUp: false,
        footerLeaving: false,
        railLeft: 0,
        railWidth: 0,
        toolbarHeight: 0,
        footerHeight: 0,
        topOffset: read().floatTopOffset,
        bottomOffset: read().floatBottomOffset,
        floatingAllowed: true,
        measuredHeight: null,
    });

    const raised = { toolbar: false, footer: false };
    const timers = { toolbar: null, footer: null };

    let floatingMedia = null;
    let cardObserver = null;
    let frame = null;

    function fits() {
        return hasFixedHeight(read().fixedHeight);
    }

    // A table that never leaves the screen has nothing to lift.
    function floats() {
        const settings = read();

        return !fits() && (settings.floatingToolbar || settings.floatingFooter) && store.get().floatingAllowed;
    }

    /**
     * Setting down takes as long as lifting off: the bar keeps its floating shape for the
     * length of the animation and only then returns to its place in the card.
     */
    function lift(bar, up) {
        if (raised[bar] === up) {
            return;
        }

        raised[bar] = up;
        clearTimeout(timers[bar]);

        if (up) {
            store.set({ [`${bar}Leaving`]: false, [`${bar}Up`]: true });

            return;
        }

        if (!store.get()[`${bar}Up`]) {
            return;
        }

        store.set({ [`${bar}Leaving`]: true });
        timers[bar] = setTimeout(() => store.set({ [`${bar}Up`]: false, [`${bar}Leaving`]: false }), LEAVE_MS);
    }

    function measure() {
        frame = null;

        const card = elements.card?.();

        if (!floats() || !card) {
            return;
        }

        const settings = read();
        const box = card.getBoundingClientRect();
        const viewport = window.innerHeight;
        const toolbarHeight = elements.toolbar?.()?.offsetHeight || store.get().toolbarHeight;
        const footerHeight = elements.footer?.()?.offsetHeight || store.get().footerHeight;
        const styles = getComputedStyle(card);
        const topOffset = declaredOffset(styles, '--table-float-top', settings.floatTopOffset);
        const bottomOffset = declaredOffset(styles, '--table-float-bottom', settings.floatBottomOffset);

        store.set({ railLeft: box.left, railWidth: box.width, toolbarHeight, footerHeight, topOffset, bottomOffset });

        lift('toolbar', settings.floatingToolbar && toolbarLifts(box, topOffset, toolbarHeight));
        lift('footer', settings.floatingFooter && footerLifts(box, viewport - bottomOffset, footerHeight));
    }

    function measureFit() {
        const card = elements.card?.();

        if (read().fixedHeight !== true || !card) {
            return;
        }

        const gap = declaredOffset(getComputedStyle(card), '--table-float-bottom', read().floatBottomOffset);
        const top = card.getBoundingClientRect().top + window.scrollY;

        store.set({ measuredHeight: fitHeight(window.innerHeight, top, gap) });
    }

    function onViewportChange() {
        frame ??= requestAnimationFrame(measure);
    }

    function onFloatingMediaChange(event) {
        store.set({ floatingAllowed: event.matches });

        if (!event.matches) {
            lift('toolbar', false);
            lift('footer', false);
        } else {
            onViewportChange();
        }
    }

    // Rows that scroll inside the table start over with the new page; the window is the Pagination's to move.
    function changePage(page) {
        emit('page-change', page);

        if (fits() && read().pageScroll) {
            elements.body?.()?.scrollTo({ top: 0 });
        }
    }

    function mount() {
        const settings = read();
        const card = elements.card?.();

        if (fits()) {
            measureFit();
            window.addEventListener('resize', measureFit);
        }

        if (!(settings.floatingToolbar || settings.floatingFooter)) {
            return;
        }

        if (window.matchMedia && settings.floatingBreakpoint) {
            floatingMedia = window.matchMedia(settings.floatingBreakpoint);
            store.set({ floatingAllowed: floatingMedia.matches });
            floatingMedia.addEventListener?.('change', onFloatingMediaChange);
        }

        measure();
        window.addEventListener('scroll', onViewportChange, { passive: true });
        window.addEventListener('resize', onViewportChange);

        // Rows arrive after the table does. Without watching the card grow, a bar that ought to
        // float from the start would wait for the first scroll to notice.
        if (window.ResizeObserver && card) {
            cardObserver = new ResizeObserver(onViewportChange);
            cardObserver.observe(card);
        }
    }

    function destroy() {
        clearTimeout(timers.toolbar);
        clearTimeout(timers.footer);
        window.removeEventListener('resize', measureFit);
        window.removeEventListener('scroll', onViewportChange);
        window.removeEventListener('resize', onViewportChange);
        floatingMedia?.removeEventListener?.('change', onFloatingMediaChange);
        cardObserver?.disconnect();
        cancelAnimationFrame(frame);
    }

    function view() {
        const settings = read();
        const state = store.get();
        const rail = { left: `${state.railLeft}px`, width: `${state.railWidth}px` };

        return {
            isTable: settings.mode !== 'cards' && settings.mode !== 'list',
            isCards: settings.mode === 'cards',
            isList: settings.mode === 'list',
            fits: fits(),
            fitStyle: fitStyle(settings.fixedHeight, state.measuredHeight),
            toolbar: { up: state.toolbarUp, leaving: state.toolbarLeaving, style: { ...rail, top: `${state.topOffset}px` } },
            footer: { up: state.footerUp, leaving: state.footerLeaving, style: { ...rail, bottom: `${state.bottomOffset}px` } },
        };
    }

    return { view, subscribe: store.subscribe, mount, destroy, changePage };
}
