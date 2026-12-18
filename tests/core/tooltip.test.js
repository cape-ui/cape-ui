import assert from 'node:assert/strict';
import { test } from 'node:test';
import { placeTooltip, tooltipArrowStyle } from '../../src/core/overlays/tooltipPlacement.js';
import { createTooltip } from '../../src/core/overlays/tooltip.js';

const QUAY_WINDOW = { width: 1000, height: 600 };
const TIP = { width: 120, height: 24 };

function box(left, top, width, height) {
    return { left, top, width, height, right: left + width, bottom: top + height };
}

test('stands centred above the trigger, off by the arrow', () => {
    assert.deepEqual(placeTooltip(box(400, 300, 40, 40), TIP, QUAY_WINDOW, 'top'), {
        top: 271,
        left: 360,
        arrow: { side: 'top', offset: 60 },
    });
});

test('swaps to below when there is no room above, and back', () => {
    assert.equal(placeTooltip(box(400, 20, 40, 40), TIP, QUAY_WINDOW, 'top').arrow.side, 'bottom');
    assert.equal(placeTooltip(box(400, 20, 40, 40), TIP, QUAY_WINDOW, 'top').top, 65);
    assert.equal(placeTooltip(box(400, 550, 40, 40), TIP, QUAY_WINDOW, 'bottom').arrow.side, 'top');
});

test('stands beside the trigger, centred on its height', () => {
    assert.deepEqual(placeTooltip(box(400, 300, 40, 40), TIP, QUAY_WINDOW, 'left'), {
        top: 308,
        left: 275,
        arrow: { side: 'left', offset: 12 },
    });
    assert.equal(placeTooltip(box(400, 300, 40, 40), TIP, QUAY_WINDOW, 'right').left, 445);
});

test('slides back inside the window while the arrow keeps pointing at the trigger', () => {
    const nearEdge = placeTooltip(box(4, 300, 20, 20), TIP, QUAY_WINDOW, 'top');

    assert.equal(nearEdge.left, 8);
    assert.equal(nearEdge.arrow.offset, 7);

    const farEdge = placeTooltip(box(980, 300, 20, 20), TIP, QUAY_WINDOW, 'top');

    assert.equal(farEdge.left, 872);
    assert.equal(farEdge.arrow.offset, 113);
});

test('the arrow hangs on the side of the tip that faces the trigger', () => {
    assert.deepEqual(tooltipArrowStyle({ side: 'top', offset: 60 }), { bottom: '-4px', left: '60px', marginLeft: '-4px' });
    assert.deepEqual(tooltipArrowStyle({ side: 'bottom', offset: 9 }), { top: '-4px', left: '9px', marginLeft: '-4px' });
    assert.deepEqual(tooltipArrowStyle({ side: 'left', offset: 12 }), { right: '-4px', top: '12px', marginTop: '-4px' });
    assert.deepEqual(tooltipArrowStyle({ side: 'right', offset: 12 }), { left: '-4px', top: '12px', marginTop: '-4px' });
});

test('a tooltip without text is closed and never asks for its teleport', () => {
    const tooltip = createTooltip({ read: () => ({ text: '', placement: 'top', delay: 0 }) });

    tooltip.mouseEnter();

    assert.deepEqual(tooltip.view(), {
        open: false,
        ready: false,
        state: 'closed',
        side: 'top',
        tipStyle: { top: '0px', left: '0px' },
        arrowStyle: { bottom: '-4px', left: '0px', marginLeft: '-4px' },
    });
});
