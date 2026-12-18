import { createStore } from '../state/store.js';

export function activeSlide(scrollLeft, pitch) {
    return pitch > 0 ? Math.round(scrollLeft / pitch) : 0;
}

export function createSwipeRow({ elements = {} }) {
    const store = createStore({ slides: 0, active: 0 });

    let frame = null;
    let listened = null;

    function measure() {
        const track = elements.track?.();

        if (!track) {
            return;
        }

        // The pitch is one slide plus the gap, read off the slides themselves rather than assumed.
        const pitch = track.children[1] ? track.children[1].offsetLeft - track.children[0].offsetLeft : track.clientWidth;

        store.set({ slides: track.children.length, active: activeSlide(track.scrollLeft, pitch) });
    }

    function onScroll() {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(measure);
    }

    function mount() {
        measure();
        listened = elements.track?.() ?? null;
        listened?.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
    }

    function destroy() {
        if (typeof window === 'undefined') {
            return;
        }

        cancelAnimationFrame(frame);
        listened?.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
    }

    return { view: () => store.get(), subscribe: store.subscribe, mount, destroy };
}
