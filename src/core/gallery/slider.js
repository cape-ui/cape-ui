import { createStore } from '../state/store.js';

export const SLIDE_DURATION = 350;
export const SLIDE_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

const RELEASE_SHARE = 0.18;
const RELEASE_VELOCITY = 0.45;
const EDGE_RESISTANCE = 3;

export function wrapIndex(value, count) {
    return count === 0 ? 0 : ((value % count) + count) % count;
}

export function canStep(index, delta, count, loop) {
    if (count < 2) {
        return false;
    }

    return loop || (index + delta >= 0 && index + delta < count);
}

export function neighbourIndex({ index, jump }, direction, count, loop) {
    if (jump?.direction === direction) {
        return jump.position;
    }

    return canStep(index, direction, count, loop) ? wrapIndex(index + direction, count) : null;
}

export function jumpDirection(from, to, count) {
    return to === wrapIndex(from - 1, count) || (to < from && to !== wrapIndex(from + 1, count)) ? -1 : 1;
}

export function resistedOffset(dx, hasPrevious, hasNext) {
    const resisted = (dx > 0 && !hasPrevious) || (dx < 0 && !hasNext);

    return resisted ? dx / EDGE_RESISTANCE : dx;
}

export function releaseStep(dx, velocity, width) {
    const threshold = width * RELEASE_SHARE;

    if (dx < -threshold || velocity < -RELEASE_VELOCITY) {
        return 1;
    }

    if (dx > threshold || velocity > RELEASE_VELOCITY) {
        return -1;
    }

    return 0;
}

export function slideTransition(animating) {
    return animating ? `transform ${SLIDE_DURATION}ms ${SLIDE_EASING}` : 'none';
}

export function trackStyle({ offset, animating }) {
    return { transform: `translate3d(${offset}px, 0, 0)`, transition: slideTransition(animating) };
}

export function trackOffset(track) {
    return new DOMMatrix(getComputedStyle(track).transform).m41;
}

/**
 * A row of slides of which one is shown: stepping, jumping, dragging and letting go, with the
 * slide animation timed here. `count`, `loop` and `width` are read at the moment of use.
 *
 * @param {{count: () => number, loop: () => boolean, width: () => number, start?: number}} settings
 */
export function createSlider({ count, loop, width, start = 0 }) {
    const store = createStore({ index: start, target: start, offset: 0, animating: false, jump: null });
    let timer = null;
    let pending = null;
    let runningDelta = 0;

    function wrap(value) {
        return wrapIndex(value, count());
    }

    function prevIndex() {
        return neighbourIndex(store.get(), -1, count(), loop());
    }

    function nextIndex() {
        return neighbourIndex(store.get(), 1, count(), loop());
    }

    function settle(onDone) {
        store.set({ animating: true });
        clearTimeout(timer);
        pending = onDone ?? null;
        timer = setTimeout(finish, SLIDE_DURATION);
    }

    function finish() {
        clearTimeout(timer);
        const done = pending;
        pending = null;
        store.set({ animating: false });
        done?.();
    }

    function interrupt(visualOffset) {
        if (!store.get().animating) {
            return store.get().offset;
        }

        const delta = pending ? runningDelta : 0;
        finish();
        store.set({ offset: visualOffset + delta * width() });

        return store.get().offset;
    }

    function afterRunning(action) {
        if (!store.get().animating) {
            return false;
        }

        finish();
        requestAnimationFrame(() => requestAnimationFrame(action));

        return true;
    }

    function step(delta) {
        if (afterRunning(() => step(delta))) {
            return true;
        }

        if (!canStep(store.get().index, delta, count(), loop())) {
            settle();
            store.set({ offset: 0 });

            return false;
        }

        store.set({ offset: -delta * width(), target: wrap(store.get().index + delta) });
        runningDelta = delta;
        settle(() => store.set({ index: wrap(store.get().index + delta), offset: 0 }));

        return true;
    }

    function goTo(position) {
        const next = wrap(position);

        if (afterRunning(() => goTo(position))) {
            return;
        }

        if (next === store.get().index) {
            return;
        }

        const direction = jumpDirection(store.get().index, next, count());

        runningDelta = direction;
        store.set({ jump: { position: next, direction }, offset: -direction * width(), target: next });
        settle(() => store.set({ index: next, jump: null, offset: 0 }));
    }

    function drag(dx) {
        store.set({ offset: resistedOffset(dx, prevIndex() !== null, nextIndex() !== null) });
    }

    function release(dx, velocity) {
        const delta = releaseStep(dx, velocity, width());

        if (delta !== 0) {
            return step(delta);
        }

        settle();
        store.set({ offset: 0 });

        return false;
    }

    function reset(destination = 0) {
        const index = wrap(destination);

        clearTimeout(timer);
        pending = null;
        store.set({ animating: false, jump: null, index, target: index, offset: 0 });
    }

    function interruptAt(track) {
        return store.get().animating ? interrupt(trackOffset(track)) : 0;
    }

    function destroy() {
        clearTimeout(timer);
        pending = null;
    }

    return { store, prevIndex, nextIndex, step, goTo, drag, release, reset, interrupt, interruptAt, wrap, destroy };
}
