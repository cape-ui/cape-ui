import { createStore, deferred } from '../state/store.js';
import { isVideo } from './media.js';
import { isImageReady, markImageReady } from './preload.js';
import { SLIDE_DURATION, SLIDE_EASING } from './slider.js';

const MORPH_DURATION = 250;
const ASPECT_TOLERANCE = 0.02;

export function fittedSize(box, width, height, enlarge = false) {
    const scale = Math.min(box.width / width, box.height / height);
    const factor = enlarge ? scale : Math.min(1, scale);

    return { width: width * factor, height: height * factor };
}

export function standsAsFitted(shown, target) {
    const sameShape = Math.abs(shown.width / shown.height - target.width / target.height) <= ASPECT_TOLERANCE * (target.width / target.height);

    return sameShape && Math.abs(shown.width - target.width) < 1;
}

export function mergeTransitions(...transitions) {
    return transitions.filter((part) => part && part !== 'none').join(', ');
}

function contentBox(image) {
    const box = image.parentElement;
    const style = getComputedStyle(box);

    return {
        width: box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
        height: box.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom),
    };
}

/**
 * The page's loaded picture stands in until the full version has decoded. `current` returns
 * the shown item, `media` its rendered element, `busy` whether the opening animation still
 * runs, during which nothing is swapped.
 *
 * @param {{current: () => object|null, media: () => HTMLImageElement|null, busy: () => boolean, afterRender?: (callback: () => void) => void}} host
 */
export function createPreview({ current, media, busy, afterRender = deferred }) {
    const store = createStore({ decoded: new Set(), sizeStyle: null });
    const timers = new Set();
    let standing = { item: undefined, decoded: null, value: false };

    function later(callback, delay) {
        const timer = setTimeout(() => {
            timers.delete(timer);
            callback();
        }, delay);

        timers.add(timer);
    }

    function isDecoded(src) {
        return store.get().decoded.has(src) || isImageReady(src);
    }

    function markDecoded(src) {
        store.set({ decoded: new Set([...store.get().decoded, src]) });
    }

    // Asked again only for another picture or after a swap, so a picture that became ready meanwhile keeps its place until it is swapped in.
    function previewing() {
        const item = current();
        const decoded = store.get().decoded.has(item?.src);

        if (standing.item !== item || standing.decoded !== decoded) {
            standing = { item, decoded, value: !!item?.preview && !isVideo(item) && !isDecoded(item.src) };
        }

        return standing.value;
    }

    function shownSource(item) {
        return item.preview && !isDecoded(item.src) ? item.preview : item.src;
    }

    function styled(style) {
        const { sizeStyle } = store.get();

        return { ...style, ...sizeStyle, transition: mergeTransitions(style.transition, sizeStyle?.transition) || style.transition };
    }

    function fit() {
        const image = media();

        if (!previewing() || !image?.naturalWidth) {
            return;
        }

        // A preview is small by nature; it stands at the size the full picture is expected to take, so nothing grows a second time.
        const size = fittedSize(contentBox(image), image.naturalWidth, image.naturalHeight, true);

        store.set({ sizeStyle: { width: `${size.width}px`, height: `${size.height}px` } });
    }

    function swapIn(src, probe) {
        markImageReady(src);

        if (store.get().decoded.has(src)) {
            return;
        }

        if (busy()) {
            later(() => swapIn(src, probe), SLIDE_DURATION);

            return;
        }

        const image = media();
        const { sizeStyle } = store.get();

        if (current()?.src !== src || !image || !sizeStyle) {
            markDecoded(src);
            store.set({ sizeStyle: null });

            return;
        }

        const shown = { width: parseFloat(sizeStyle.width), height: parseFloat(sizeStyle.height) };
        const target = fittedSize(contentBox(image), probe.naturalWidth, probe.naturalHeight);

        markDecoded(src);

        if (standsAsFitted(shown, target)) {
            store.set({ sizeStyle: null });

            return;
        }

        store.set({
            sizeStyle: {
                width: `${target.width}px`,
                height: `${target.height}px`,
                transition: `width ${MORPH_DURATION}ms ${SLIDE_EASING}, height ${MORPH_DURATION}ms ${SLIDE_EASING}`,
            },
        });
        later(() => {
            if (current()?.src === src) {
                store.set({ sizeStyle: null });
            }
        }, MORPH_DURATION);
    }

    function shownChanged(open, src, preview) {
        store.set({ sizeStyle: null });

        if (!open || !src || !preview || isDecoded(src)) {
            return;
        }

        afterRender(fit);
        const probe = new Image();
        probe.src = src;
        probe.decode().then(() => swapIn(src, probe), () => {});
    }

    function destroy() {
        timers.forEach((timer) => clearTimeout(timer));
        timers.clear();
    }

    return { store, shownSource, styled, fit, swapIn, shownChanged, destroy };
}
