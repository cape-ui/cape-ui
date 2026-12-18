import { createReactions } from '../state/reactions.js';
import { createStore, deferred } from '../state/store.js';

export function headingDepth(items, item, deepest) {
    const outermost = Math.min(...items.map((entry) => entry.level ?? 1));

    return Math.min((item.level ?? 1) - outermost, deepest);
}

export function reachedHeading(headings, offset) {
    let reached = null;

    for (const heading of headings) {
        if (heading.top <= offset + 1) {
            reached = heading.id;
        }
    }

    return reached;
}

export function createTableOfContents({ read, afterRender = deferred }) {
    const store = createStore({ active: null });

    let headings = [];
    let frame = null;
    let listening = false;

    function pageIsAtItsEnd() {
        const root = document.documentElement;

        return root.scrollHeight > window.innerHeight && window.innerHeight + window.scrollY >= root.scrollHeight - 2;
    }

    function measure() {
        frame = null;

        if (headings.length === 0) {
            store.set({ active: null });

            return;
        }

        if (pageIsAtItsEnd()) {
            store.set({ active: headings[headings.length - 1].id });

            return;
        }

        store.set({ active: reachedHeading(headings.map((heading) => ({ id: heading.id, top: heading.getBoundingClientRect().top })), read().offset) });
    }

    function schedule() {
        if (frame === null) {
            frame = window.requestAnimationFrame(measure);
        }
    }

    function teardown() {
        if (listening) {
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            listening = false;
        }

        if (frame !== null) {
            window.cancelAnimationFrame(frame);
            frame = null;
        }

        headings = [];
    }

    function setup() {
        teardown();
        headings = read().items.map((item) => document.getElementById(item.id)).filter(Boolean);
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        listening = true;
        measure();
    }

    function itemsChanged() {
        if (typeof window === 'undefined' || !listening) {
            return;
        }

        afterRender(setup);
    }

    const reactions = createReactions();

    reactions.onSetting(() => read().items, itemsChanged, { deep: true });

    return { view: () => store.get(), subscribe: store.subscribe, mount: setup, destroy: teardown, observed: reactions.observed, sync: reactions.sync };
}
