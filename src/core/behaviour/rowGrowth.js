import { isKeyboardFocus, trackInputModality } from '../overlays/inputModality.js';

const EDGE = 8;
const DELAY = 120;

/** How much wider an element has to be for every text in it that ends in an ellipsis to fit. */
export function missingWidth(element) {
    const missing = [...element.querySelectorAll('*')]
        .filter((node) => node.scrollWidth > node.clientWidth && getComputedStyle(node).textOverflow === 'ellipsis')
        .map((node) => node.scrollWidth - node.clientWidth);

    return missing.length ? Math.max(...missing) + 1 : 0;
}

// The top layer is the one place a scrolling sidebar does not cut off; a popover gets there without leaving its parent.
function lift(row, box) {
    row.parentElement.style.height = `${box.height}px`;
    row.style.cssText = `position: fixed; inset: auto; top: ${box.top}px; left: ${box.left}px; width: ${box.width}px; height: ${box.height}px; margin: 0; padding: 0; border: 0; overflow: visible; background: none; color: inherit;`;
    row.dataset.grown = 'open';

    if (row.showPopover) {
        row.popover = 'manual';
        row.showPopover();
    }

    row.getBoundingClientRect();
}

function settle(row) {
    delete row.dataset.grown;
    row.removeAttribute('popover');
    row.removeAttribute('style');
    row.parentElement?.style.removeProperty('height');
}

/**
 * Rows that grow to the right, over what stands beside them, while the pointer or the keyboard is on
 * them and a text in them is cut off. Nothing around a row moves: its parent, which holds nothing
 * else, keeps the height. The rows pass their own events in; `data-grown` marks a row that is grown
 * (`open`) or on its way back (`closing`).
 */
export function createRowGrowth() {
    const lifted = new Set();
    let row = null;
    let openedBy = null;
    let timer = null;

    function open() {
        const missing = row?.isConnected ? missingWidth(row) : 0;

        if (!missing) {
            return;
        }

        if (!lifted.has(row)) {
            lift(row, row.getBoundingClientRect());
            lifted.add(row);
        }

        const { left, width } = row.getBoundingClientRect();

        row.dataset.grown = 'open';
        row.style.width = `${Math.max(width, Math.min(width + missing, window.innerWidth - left - EDGE))}px`;
        listen();
    }

    function drop(target) {
        settle(target);
        lifted.delete(target);
    }

    async function shrink(target) {
        if (!lifted.has(target)) {
            return;
        }

        target.dataset.grown = 'closing';
        target.style.width = `${target.parentElement?.getBoundingClientRect().width ?? 0}px`;
        await Promise.allSettled(target.getAnimations().map((animation) => animation.finished));

        if (target.dataset.grown === 'closing') {
            drop(target);
        }
    }

    function leave() {
        clearTimeout(timer);
        unlisten();

        const left = row;

        row = null;
        openedBy = null;

        return left;
    }

    function close() {
        const left = leave();

        if (left) {
            shrink(left);
        }
    }

    function closeAtOnce() {
        leave();
        lifted.forEach(drop);
    }

    function enter(target, source) {
        if (row !== target) {
            close();
        }

        row = target;
        openedBy = source;
        clearTimeout(timer);
        timer = setTimeout(open, DELAY);
    }

    function followScroll() {
        if (openedBy !== 'focus') {
            closeAtOnce();
            return;
        }

        const { top, left } = row.parentElement.getBoundingClientRect();

        row.style.top = `${top}px`;
        row.style.left = `${left}px`;
    }

    function closeOnEscape(event) {
        if (event.key === 'Escape') {
            close();
        }
    }

    // A row in the top layer hands the wheel to the page instead of to the sidebar it belongs to.
    function listen() {
        window.addEventListener('wheel', closeAtOnce, { capture: true, passive: true });
        window.addEventListener('scroll', followScroll, true);
        window.addEventListener('resize', closeAtOnce);
        document.addEventListener('keydown', closeOnEscape, true);
    }

    function unlisten() {
        if (typeof window === 'undefined') {
            return;
        }

        window.removeEventListener('wheel', closeAtOnce, { capture: true });
        window.removeEventListener('scroll', followScroll, true);
        window.removeEventListener('resize', closeAtOnce);
        document.removeEventListener('keydown', closeOnEscape, true);
    }

    return {
        mount: trackInputModality,
        destroy: closeAtOnce,
        mouseEnter: (event) => enter(event.currentTarget, 'hover'),
        mouseLeave: () => openedBy === 'hover' && close(),
        focusIn: (event) => isKeyboardFocus(event.target) && enter(event.currentTarget, 'focus'),
        focusOut: () => openedBy === 'focus' && close(),
    };
}
