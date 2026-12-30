import { createReactions } from '../state/reactions.js';
import { createStore, deferred } from '../state/store.js';
import { isVideo, thumbnailOf } from './media.js';
import { coveringArea, requestSmallCopy, smallCopyOf } from './smallCopy.js';

// Renders only the thumbnails around the shown part of the strip; spacers keep its full scroll width.
const MIN_REACH = 12;
const GAP_REM = 0.375;
// A thumbnail at its largest on a screen with two pixels per point.
const DRAWN = { width: 168, height: 112 };
// Pictures passing by in a scroll are not worth loading.
const CALM = 120;

/** How many thumbnails are rendered on each side of the centre: half a strip in sight and half a strip beyond it. */
export function reachOf(stripWidth, step) {
    return step > 0 ? Math.max(MIN_REACH, Math.ceil(stripWidth / step)) : MIN_REACH;
}

export function thumbnailRange(count, centre, reach = MIN_REACH) {
    const size = reach * 2 + 1;

    if (count <= size) {
        return { start: 0, end: count };
    }

    const start = Math.min(Math.max(0, centre - reach), count - size);

    return { start, end: start + size };
}

export function shownThumbnails(images, range) {
    return images.slice(range.start, range.end).map((image, offset) => ({ image, position: range.start + offset }));
}

export function spacerStyle(count) {
    return { width: `calc(${count} * (var(--cape-gallery-thumbnail-width) + ${GAP_REM}rem) - ${GAP_REM}rem)` };
}

export function centreOfScroll(scrollLeft, stripWidth, step) {
    return Math.floor((scrollLeft + stripWidth / 2) / step);
}

export function centredLeft(buttonLeft, buttonWidth, stripWidth) {
    return Math.max(0, buttonLeft - (stripWidth - buttonWidth) / 2);
}

/** How an entry stands in the strip: its own small picture, a small copy drawn from the full one, or the full one where no copy can be made. */
export function thumbnailShows(image, uncopied) {
    if (image.thumb) {
        return 'picture';
    }

    const src = thumbnailOf(image);

    if (!src) {
        return isVideo(image) ? 'frame' : 'blank';
    }

    return uncopied.has(src) ? 'picture' : 'copy';
}

/**
 * The strip of small pictures: which of them are rendered, the scrolling that keeps the
 * current one in the middle, and the small copies drawn for entries that bring no `thumb`.
 * `read` returns `images` and `index`; `elements.strip` is the scrolling element.
 *
 * @param {{read: () => {images: object[], index: number}, elements?: {strip?: () => HTMLElement|null}, afterRender?: (callback: () => void) => void}} host
 */
export function createThumbnails({ read, elements = {}, afterRender = deferred }) {
    const store = createStore({ centre: read().index, reach: MIN_REACH, uncopied: new Set() });
    const reactions = createReactions();
    const drawn = new WeakMap();
    const undrawn = new Set();
    let calm = null;
    let placed = false;

    function view() {
        const { images } = read();
        const { centre, reach, uncopied } = store.get();
        const range = thumbnailRange(images.length, centre, reach);

        const shown = shownThumbnails(images, range).map((entry) => ({ ...entry, shows: thumbnailShows(entry.image, uncopied) }));

        return { range, shown, before: spacerStyle(range.start), after: spacerStyle(images.length - range.end) };
    }

    function measure() {
        const strip = elements.strip?.();
        const width = strip?.querySelector('[data-position]')?.getBoundingClientRect().width ?? 0;

        if (width === 0) {
            return null;
        }

        const { columnGap, paddingLeft } = getComputedStyle(strip);

        return { strip, width, step: width + (parseFloat(columnGap) || 0), padding: parseFloat(paddingLeft) || 0 };
    }

    function followScroll() {
        const measured = measure();

        if (!measured) {
            return;
        }

        const { strip, step } = measured;

        store.set({ centre: centreOfScroll(strip.scrollLeft, strip.clientWidth, step), reach: reachOf(strip.clientWidth, step) });
        drawOnceCalm();
    }

    // The place of a thumbnail follows from its position, so the strip also reaches one that is not rendered yet; scrolling there renders it.
    function reveal() {
        const { index } = read();
        const measured = measure();

        if (!measured) {
            store.set({ centre: index });

            return;
        }

        const { strip, width, step, padding } = measured;

        store.set({ reach: reachOf(strip.clientWidth, step) });
        strip.scrollTo({ left: centredLeft(padding + index * step, width, strip.clientWidth), behavior: placed ? 'smooth' : 'instant' });
        placed = true;
    }

    // ----- Small copies -----

    function paint(canvas, copy) {
        const context = canvas.getContext('2d');

        Object.assign(canvas, DRAWN);

        if (context) {
            context.imageSmoothingQuality = 'high';
            context.drawImage(copy, ...coveringArea(copy, DRAWN), 0, 0, DRAWN.width, DRAWN.height);
        }
    }

    function draw(canvas, src) {
        if (!canvas || !src || drawn.get(canvas) === src) {
            return;
        }

        const copy = smallCopyOf(src);

        drawn.set(canvas, src);

        if (copy) {
            paint(canvas, copy);

            return;
        }

        canvas.width = DRAWN.width;
        undrawn.add(canvas);
        drawOnceCalm();
    }

    function drawOnceCalm() {
        if (undrawn.size === 0) {
            return;
        }

        clearTimeout(calm);
        calm = setTimeout(requestCopies, CALM);
    }

    function distanceFromMiddle(canvas, middle) {
        const { left, width } = canvas.getBoundingClientRect();

        return Math.abs(left + width / 2 - middle);
    }

    function requestCopies() {
        const strip = elements.strip?.()?.getBoundingClientRect();
        const middle = strip ? strip.left + strip.width / 2 : 0;
        const requested = [...undrawn]
            .filter((canvas) => canvas.isConnected)
            .map((canvas) => ({ canvas, src: drawn.get(canvas), distance: distanceFromMiddle(canvas, middle) }))
            .sort((a, b) => a.distance - b.distance);

        undrawn.clear();

        for (const { canvas, src } of requested) {
            const wanted = () => canvas.isConnected && drawn.get(canvas) === src;

            requestSmallCopy(src, { wanted }).then((copy) => {
                if (!wanted()) {
                    return;
                }

                if (copy) {
                    paint(canvas, copy);
                } else {
                    store.set({ uncopied: new Set([...store.get().uncopied, src]) });
                }
            });
        }
    }

    reactions.onSetting(() => read().index, () => afterRender(reveal));
    afterRender(reveal);

    function destroy() {
        clearTimeout(calm);
        undrawn.clear();
        reactions.stop();
    }

    return { view, subscribe: store.subscribe, destroy, observed: reactions.observed, sync: reactions.sync, followScroll, reveal, draw };
}
