import { anchoredLeft } from '../behaviour/anchoredLeft.js';

/**
 * Downwards, unless the panel would run past the bottom edge. Opening upwards from the
 * middle of a window just because the anchor sits there reads as a glitch, so the height of
 * the panel decides, not the position of the anchor.
 */
function top(rect, height, viewport, settings) {
    const below = rect.bottom + settings.offset;
    const above = rect.top - settings.offset - height;
    const fitsBelow = below + height + settings.margin <= viewport.height;
    const fitsAbove = above >= settings.margin;

    if (settings.side === 'top') {
        return height === 0 || fitsAbove || !settings.flip || !fitsBelow ? Math.max(settings.margin, above) : below;
    }

    if (height === 0 || fitsBelow || !settings.flip) {
        return below;
    }

    return Math.max(settings.margin, above);
}

function clamp(value, size, room, margin) {
    return Math.max(margin, Math.min(value, room - size - margin));
}

function alignedStart(start, end, size, room, settings) {
    if (settings.align === 'end') {
        return clamp(end - size, size, room, settings.margin);
    }

    if (settings.align === 'center') {
        return clamp((start + end - size) / 2, size, room, settings.margin);
    }

    return clamp(start, size, room, settings.margin);
}

function beside(rect, width, viewport, settings) {
    const right = rect.right + settings.offset;
    const left = rect.left - settings.offset - width;
    const fitsRight = right + width + settings.margin <= viewport.width;
    const fitsLeft = left >= settings.margin;

    if (settings.side === 'left') {
        return fitsLeft || !settings.flip || !fitsRight ? left : right;
    }

    return fitsRight || !settings.flip || !fitsLeft ? right : left;
}

/**
 * Where a floating panel goes. `rect` is the anchor's box in the window, `size` the panel's
 * `width` and `height`, `viewport` the window's `width` and `height`; `settings` needs `side`,
 * `align`, `offset`, `margin` and `flip`.
 *
 * @returns {{top: number, left: number}}
 */
export function placePopover(rect, size, viewport, settings) {
    if (settings.side === 'left' || settings.side === 'right') {
        return {
            top: alignedStart(rect.top, rect.bottom, size.height, viewport.height, settings),
            left: clamp(beside(rect, size.width, viewport, settings), size.width, viewport.width, settings.margin),
        };
    }

    return {
        top: top(rect, size.height, viewport, settings),
        left: settings.align === null
            ? anchoredLeft(rect, size.width, settings.margin, viewport.width)
            : alignedStart(rect.left, rect.right, size.width, viewport.width, settings),
    };
}
