import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createButton, forwardClick } from '../../src/core/actions/button.js';
import { initials } from '../../src/core/display/initials.js';
import { progressPercent } from '../../src/core/display/progress.js';
import { skeletonLineWidths } from '../../src/core/display/skeleton.js';
import { sameChoice } from '../../src/core/forms/choice.js';

const click = () => ({ prevented: false, preventDefault() { this.prevented = true; } });

test('a disabled control calls the click off instead of passing it on', () => {
    const emitted = [];
    const refused = click();
    const passed = click();

    forwardClick(refused, true, (...args) => emitted.push(args));
    forwardClick(passed, false, (...args) => emitted.push(args));

    assert.equal(refused.prevented, true);
    assert.deepEqual(emitted, [['click', passed]]);
});

test('the menu of a split button opens, closes and says so', () => {
    const settings = { disabled: false, loading: false };
    const emitted = [];
    const button = createButton({ read: () => settings, emit: (...args) => emitted.push(args[0]) });

    button.menuClick(click());
    assert.equal(button.view().menuOpen, true);

    button.closeMenu();
    button.closeMenu();

    settings.loading = true;
    button.menuClick(click());
    button.actionClick(click());

    assert.equal(button.view().menuOpen, false);
    assert.deepEqual(emitted, ['menu-open', 'menu-close']);
});

test('choices compare as text unless one is an object', () => {
    assert.equal(sameChoice(4, '4'), true);
    assert.equal(sameChoice(null, 'null'), false);
    assert.equal(sameChoice({ berth: 4 }, { berth: 4 }), false);
});

test('initials come from the first two words', () => {
    assert.equal(initials('  north quay harbour master '), 'NQ');
    assert.equal(initials(''), '');
});

test('progress stays between nothing and all', () => {
    assert.equal(progressPercent(3, 12), 25);
    assert.equal(progressPercent(20, 12), 100);
    assert.equal(progressPercent(5, 0), 0);
});

test('the last of several skeleton lines stops short', () => {
    assert.deepEqual(skeletonLineWidths(3), ['100%', '100%', '60%']);
    assert.deepEqual(skeletonLineWidths(1), ['100%']);
    assert.deepEqual(skeletonLineWidths(0), ['100%']);
});
