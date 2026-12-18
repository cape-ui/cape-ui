// The tip stands off by exactly as much as the arrow sticks out, so the arrow touches
// the trigger and the body of the tip does not.
const ARROW = 5;
const OFFSET = ARROW;
const EDGE = 8;

function sideWithRoom(wanted, trigger, tip, viewport) {
    if (wanted === 'top' && trigger.top - tip.height - OFFSET < EDGE) {
        return 'bottom';
    }

    if (wanted === 'bottom' && trigger.bottom + tip.height + OFFSET > viewport.height - EDGE) {
        return 'top';
    }

    return wanted;
}

function beside(side, trigger, tip) {
    if (side === 'top') {
        return { top: trigger.top - tip.height - OFFSET, left: trigger.left + trigger.width / 2 - tip.width / 2 };
    }

    if (side === 'bottom') {
        return { top: trigger.bottom + OFFSET, left: trigger.left + trigger.width / 2 - tip.width / 2 };
    }

    if (side === 'left') {
        return { top: trigger.top + trigger.height / 2 - tip.height / 2, left: trigger.left - tip.width - OFFSET };
    }

    return { top: trigger.top + trigger.height / 2 - tip.height / 2, left: trigger.right + OFFSET };
}

/**
 * Where a tooltip and its arrow go. `trigger` is the box of the element the tip belongs to,
 * `tip` the `width` and `height` of the tip, `viewport` those of the window.
 *
 * @returns {{top: number, left: number, arrow: {side: string, offset: number}}}
 */
export function placeTooltip(trigger, tip, viewport, wanted) {
    const side = sideWithRoom(wanted, trigger, tip, viewport);
    const free = beside(side, trigger, tip);
    const left = Math.max(EDGE, Math.min(free.left, viewport.width - tip.width - EDGE));
    const top = Math.max(EDGE, Math.min(free.top, viewport.height - tip.height - EDGE));

    // The arrow points at the trigger's middle, not at the tip's: near a viewport edge the
    // tip slides sideways, and an arrow that slid with it would point past the target.
    const along = side === 'top' || side === 'bottom'
        ? { centre: trigger.left + trigger.width / 2 - left, span: tip.width }
        : { centre: trigger.top + trigger.height / 2 - top, span: tip.height };

    return {
        top,
        left,
        arrow: {
            side,
            offset: Math.max(ARROW + 2, Math.min(along.centre, along.span - ARROW - 2)),
        },
    };
}

/** Half the rotated square hides behind the tip; the other half is the arrow. */
export function tooltipArrowStyle(arrow) {
    const shift = '-4px';

    if (arrow.side === 'top') {
        return { bottom: shift, left: `${arrow.offset}px`, marginLeft: '-4px' };
    }

    if (arrow.side === 'bottom') {
        return { top: shift, left: `${arrow.offset}px`, marginLeft: '-4px' };
    }

    if (arrow.side === 'left') {
        return { right: shift, top: `${arrow.offset}px`, marginTop: '-4px' };
    }

    return { left: shift, top: `${arrow.offset}px`, marginTop: '-4px' };
}
