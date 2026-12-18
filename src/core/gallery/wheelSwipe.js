const DECIDE_AFTER = 4;
const SIDEWAYS_SHARE = 0.4;
const COMMIT_SHARE = 0.3;
const QUIET_MS = 90;
const REST_MS = 160;
const FRESH_PUSH = 12;

export function gestureAxis(sumX, sumY) {
    if (Math.hypot(sumX, sumY) < DECIDE_AFTER) {
        return null;
    }

    return Math.abs(sumX) >= Math.hypot(sumX, sumY) * SIDEWAYS_SHARE ? 'x' : 'y';
}

export function isFreshPush(deltaX, deltaY, lastPush) {
    const push = Math.abs(deltaX);

    return push > FRESH_PUSH && push > lastPush * 1.6 && push > Math.abs(deltaY) * SIDEWAYS_SHARE;
}

export function isCommitted(sumX, width) {
    return Math.abs(sumX) >= width * COMMIT_SHARE;
}

/*
 * Two fingers moved sideways on a trackpad arrive as wheel events, with no word on when the
 * fingers touch down or lift. A gesture is therefore read from the stream itself:
 *
 * - Its direction is decided once a few pixels have come in. Sideways wins as soon as it makes
 *   up a fair share of the travel, so a slanted swipe still counts; from then on the vertical
 *   part of the same gesture is ignored.
 * - The slide follows the fingers. It is let go when the stream falls quiet, or at once when
 *   it has been pulled far enough that the outcome is certain.
 * - After that the system keeps sending momentum, which decays steadily. Events that grow
 *   again are fingers pushing anew and start the next gesture; decaying ones are dropped.
 */

/**
 * @param {{ start: () => number, drag: (offset: number) => void, release: (offset: number, velocity: number) => void, width: () => number }} slide
 * @returns {(event: WheelEvent) => 'x' | 'y' | 'pending'} the direction of the gesture the event belongs to
 */
export function createWheelSwipe(slide) {
    let axis = null;
    let sumX = 0;
    let sumY = 0;
    let base = 0;
    let velocity = 0;
    let lastTime = 0;
    let lastPush = 0;
    let spent = false;
    let quiet = null;
    let rest = null;

    function forget() {
        axis = null;
        sumX = 0;
        sumY = 0;
        spent = false;
        lastPush = 0;
    }

    function letGo(speed) {
        clearTimeout(quiet);

        if (axis === 'x' && !spent) {
            spent = true;
            slide.release(base - sumX, speed);
        }
    }

    return function onWheel(event) {
        if (event.ctrlKey || event.deltaMode !== 0) {
            return 'y';
        }

        const now = performance.now();
        const push = Math.abs(event.deltaX);

        clearTimeout(rest);
        rest = setTimeout(forget, REST_MS);

        if (spent) {
            const fresh = isFreshPush(event.deltaX, event.deltaY, lastPush);

            lastPush = push;

            if (!fresh) {
                event.preventDefault();

                return 'x';
            }

            forget();
        }

        sumX += event.deltaX;
        sumY += event.deltaY;

        if (axis === null) {
            axis = gestureAxis(sumX, sumY);

            if (axis === null) {
                return 'pending';
            }

            if (axis === 'x') {
                base = slide.start();
                lastTime = now;
            }
        }

        if (axis === 'y') {
            return 'y';
        }

        event.preventDefault();
        velocity = -event.deltaX / Math.max(1, now - lastTime);
        lastTime = now;
        lastPush = push;
        slide.drag(base - sumX);
        clearTimeout(quiet);

        if (isCommitted(sumX, slide.width())) {
            letGo(velocity);
        } else {
            // A stream that falls quiet has come to rest: only the distance decides then.
            quiet = setTimeout(() => letGo(0), QUIET_MS);
        }

        return 'x';
    };
}
