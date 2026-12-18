import { createReactions } from '../state/reactions.js';
import { createStore, deferred } from '../state/store.js';

// Renders only the thumbnails around the shown part of the strip; spacers keep its full scroll width.
const WINDOW = 40;
const GAP_REM = 0.375;

export function thumbnailRange(count, centre) {
    if (count <= WINDOW * 2 + 1) {
        return { start: 0, end: count };
    }

    const start = Math.min(Math.max(0, centre - WINDOW), count - WINDOW * 2 - 1);

    return { start, end: start + WINDOW * 2 + 1 };
}

export function shownThumbnails(images, range) {
    return images.slice(range.start, range.end).map((image, offset) => ({ image, position: range.start + offset }));
}

export function spacerStyle(count) {
    return { width: `calc(${count} * (var(--cape-gallery-thumbnail-width) + ${GAP_REM}rem) - ${GAP_REM}rem)` };
}

export function centreOfScroll(scrollLeft, stripWidth, step) {
    return Math.round((scrollLeft + stripWidth / 2) / step);
}

export function centredLeft(buttonLeft, buttonWidth, stripWidth) {
    return Math.max(0, buttonLeft - (stripWidth - buttonWidth) / 2);
}

/**
 * The strip of small pictures: which of them are rendered, and the scrolling that keeps the
 * current one in the middle. `read` returns `images` and `index`; `elements.strip` is the
 * scrolling element.
 *
 * @param {{read: () => {images: object[], index: number}, elements?: {strip?: () => HTMLElement|null}, afterRender?: (callback: () => void) => void}} host
 */
export function createThumbnails({ read, elements = {}, afterRender = deferred }) {
    const store = createStore({ centre: read().index });
    const reactions = createReactions();

    function view() {
        const { images } = read();
        const range = thumbnailRange(images.length, store.get().centre);

        return { range, shown: shownThumbnails(images, range), before: spacerStyle(range.start), after: spacerStyle(images.length - range.end) };
    }

    function followScroll() {
        const strip = elements.strip?.();
        const first = strip?.querySelector('[data-position]');

        if (!first) {
            return;
        }

        const step = first.offsetWidth + parseFloat(getComputedStyle(strip).columnGap || '0');

        store.set({ centre: centreOfScroll(strip.scrollLeft, strip.clientWidth, step) });
    }

    function reveal() {
        const { index } = read();
        const strip = elements.strip?.();

        store.set({ centre: index });
        const button = strip?.querySelector(`[data-position="${index}"]`);

        if (!button) {
            return;
        }

        strip.scrollTo({ left: centredLeft(button.offsetLeft, button.offsetWidth, strip.clientWidth), behavior: 'smooth' });
    }

    reactions.onSetting(() => read().index, () => afterRender(reveal));
    afterRender(reveal);

    function destroy() {
        reactions.stop();
    }

    return { view, subscribe: store.subscribe, destroy, observed: reactions.observed, sync: reactions.sync, followScroll, reveal };
}
