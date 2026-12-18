import { preloadImage } from './preload.js';

const SIGHT_MARGIN = '200px';
const sources = new WeakMap();
let observer = null;

function watch(element) {
    if (typeof IntersectionObserver === 'undefined') {
        preloadImage(sources.get(element));

        return;
    }

    observer ??= new IntersectionObserver((entries) => {
        entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
            preloadImage(sources.get(entry.target));
            observer.unobserve(entry.target);
        });
    }, { rootMargin: SIGHT_MARGIN });

    observer.observe(element);
}

export function preloadOnSight(element, src) {
    sources.set(element, src);
    watch(element);
}

export function forgetOnSight(element) {
    observer?.unobserve(element);
    sources.delete(element);
}
