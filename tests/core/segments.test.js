import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createChoiceSegment } from '../../src/core/editing/choiceSegment.js';
import { createEditSegment } from '../../src/core/editing/editSegment.js';
import { createFieldSegment } from '../../src/core/editing/fieldSegment.js';

const MOORINGS = [{ value: 'buoy', label: 'Buoy' }, { value: 'pontoon', label: 'Pontoon', state: 'success' }];

test('an edit segment closes after a write that went through', () => {
    const settings = { error: '', saving: false };
    const segment = createEditSegment({ read: () => settings });

    segment.toggle();
    settings.saving = true;
    segment.sync();
    settings.error = 'No such berth';
    settings.saving = false;
    segment.sync();
    assert.equal(segment.view().open, true);

    settings.error = '';
    settings.saving = true;
    segment.sync();
    settings.saving = false;
    segment.sync();
    assert.equal(segment.view().open, false);
});

test('a choice segment saves another choice and only closes on the same one', () => {
    const settings = { options: MOORINGS, modelValue: 'pontoon' };
    const saved = [];
    const segment = createChoiceSegment({ read: () => settings, emit: (name, value) => saved.push([name, value]) });

    assert.equal(segment.view().selected.label, 'Pontoon');

    segment.toggle();
    segment.pick(MOORINGS[1]);
    assert.equal(segment.view().open, false);

    segment.toggle();
    segment.pick(MOORINGS[0]);

    assert.deepEqual(saved, [['save', 'buoy']]);
});

test('only a copying segment with a value swallows the click', async () => {
    const settings = { value: 'BERTH-17', copy: false };
    const copied = [];
    const segment = createFieldSegment({ read: () => settings, copy: async (text) => copied.push(text) > 0 });
    let stopped = 0;
    const event = { stopPropagation: () => { stopped += 1; } };

    segment.click(event);
    assert.equal(segment.view().copied, false);

    settings.copy = true;
    segment.click(event);
    await Promise.resolve();
    await Promise.resolve();
    segment.destroy();

    assert.equal(stopped, 1);
    assert.deepEqual(copied, ['BERTH-17']);
    assert.equal(segment.view().copied, true);
    assert.equal(segment.view().filled, true);
});

test('a copy that was refused shows no notice', async () => {
    const segment = createFieldSegment({ read: () => ({ value: 'BERTH-17', copy: true }), copy: async () => false });

    segment.click({ stopPropagation() {} });
    await Promise.resolve();
    await Promise.resolve();

    assert.equal(segment.view().copied, false);
    segment.destroy();
});

test('closing the message of a failed write tells the host and lasts until the next failure', () => {
    const settings = { options: MOORINGS, modelValue: 'pontoon', error: '', saving: false };
    const told = [];
    const segment = createChoiceSegment({ read: () => settings, emit: (name, value) => told.push([name, value]) });
    const fail = () => {
        settings.saving = true;
        segment.sync();
        Object.assign(settings, { error: 'No such berth', saving: false });
        segment.sync();
    };

    segment.dismiss();
    fail();
    assert.equal(segment.view().error, 'No such berth');

    segment.dismiss();
    segment.dismiss();
    assert.equal(segment.view().error, '');

    fail();
    assert.equal(segment.view().error, 'No such berth');

    segment.pick(MOORINGS[1]);
    assert.equal(segment.view().error, '');

    segment.pick(MOORINGS[0]);
    assert.equal(segment.view().error, 'No such berth');
    assert.deepEqual(told, [['cancel', undefined], ['cancel', undefined], ['save', 'buoy']]);
});

test('leaving the editor settles a message seen in it, one that arrives later stands in place of the value', () => {
    const settings = { error: '', saving: false };
    const told = [];
    const segment = createEditSegment({ read: () => settings, emit: (name) => told.push(name) });

    segment.toggle();
    settings.error = 'No such berth';
    segment.sync();
    segment.close();
    segment.close();
    assert.deepEqual([segment.view().error, told], ['', ['cancel']]);

    settings.error = '';
    segment.sync();
    segment.toggle();
    segment.close();
    settings.error = 'No such berth';
    segment.sync();
    assert.deepEqual([segment.view().error, told], ['No such berth', ['cancel']]);
});
