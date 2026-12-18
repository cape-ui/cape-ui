import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createConfirmDialog } from '../../src/core/overlays/confirm.js';

const DEFAULTS = { title: '', message: '', variant: 'primary' };

test('a question opens the dialog and settles with the answer', async () => {
    const dialog = createConfirmDialog(DEFAULTS);
    const asked = dialog.ask({ title: 'Release berth 12?', variant: 'danger' });

    assert.equal(dialog.state().open, true);
    assert.deepEqual(dialog.state().options, { title: 'Release berth 12?', message: '', variant: 'danger' });

    dialog.answer(true);

    assert.equal(await asked, true);
    assert.equal(dialog.state().open, false);
});

test('a second question counts the first as declined', async () => {
    const dialog = createConfirmDialog(DEFAULTS);
    const first = dialog.ask({ title: 'Cancel the ferry?' });
    const second = dialog.ask({ title: 'Close the lock?' });

    assert.equal(await first, false);
    assert.equal(dialog.state().options.title, 'Close the lock?');

    dialog.answer(false);
    assert.equal(await second, false);
});

test('each question starts from the defaults again', () => {
    const dialog = createConfirmDialog(DEFAULTS);

    dialog.ask({ message: 'The tide table will be lost.', variant: 'danger' });
    dialog.answer(false);
    dialog.ask({ title: 'Lift the boat out?' });

    assert.deepEqual(dialog.state().options, { title: 'Lift the boat out?', message: '', variant: 'primary' });
});

test('an answer without a question changes nothing', () => {
    const dialog = createConfirmDialog(DEFAULTS);
    let changes = 0;

    dialog.subscribe(() => {
        changes++;
    });
    dialog.answer(true);

    assert.equal(changes, 0);
});
