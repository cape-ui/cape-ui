import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createInlineEdit, displayEdit, parseEdit } from '../../src/core/editing/inlineEdit.js';

function mount(overrides = {}) {
    const settings = { value: 12, parts: [{ key: '' }], type: 'integer', separator: '', prefix: '', suffix: '', saving: false, error: '', autoStart: false, ...overrides };
    const emitted = [];
    const edit = createInlineEdit({ read: () => settings, emit: (...args) => emitted.push(args), afterRender: (callback) => callback() });

    return { edit, settings, emitted };
}

test('numbers refuse what is no number of 0 or more', () => {
    assert.equal(parseEdit('  ', 'integer'), null);
    assert.equal(parseEdit('7,6', 'integer'), 8);
    assert.equal(parseEdit('7,6', 'decimal'), 7.6);
    assert.equal(parseEdit('-1', 'decimal'), undefined);
    assert.equal(parseEdit('deep', 'integer'), undefined);
    assert.equal(parseEdit(' Pier 3 ', 'text'), 'Pier 3');
});

test('the shown value joins the filled parts between the units', () => {
    const settings = { value: { length: 12, beam: null, draught: 2 }, parts: [{ key: 'length' }, { key: 'beam' }, { key: 'draught' }], separator: '×', prefix: '', suffix: 'm' };

    assert.equal(displayEdit(settings), '12 × 2 m');
});

test('starting copies the value into the draft', () => {
    const { edit } = mount();

    edit.start();

    assert.equal(edit.view().editing, true);
    assert.deepEqual(edit.view().draft, { '': '12' });
    assert.equal(edit.view().state, 'editing');
});

test('a changed value is saved and the one before remembered', () => {
    const { edit, emitted } = mount();

    edit.start();
    edit.setDraft('', '14');
    edit.commit();

    assert.deepEqual(emitted, [['save', 14]]);
    assert.equal(edit.view().previous, 12);
    assert.equal(edit.view().editing, true);
});

test('an unchanged value cancels instead of saving', () => {
    const { edit, emitted } = mount();

    edit.start();
    edit.commit();

    assert.deepEqual(emitted, [['cancel']]);
    assert.equal(edit.view().editing, false);
});

test('a refused entry stays open and says so until it is typed over', () => {
    const { edit, emitted } = mount();

    edit.start();
    edit.setDraft('', 'shallow');
    edit.commit();

    assert.equal(edit.view().refused, true);
    assert.deepEqual(emitted, []);

    edit.clearRefusal();
    assert.equal(edit.view().refused, false);
});

test('several parts save as one object', () => {
    const { edit, emitted } = mount({ value: { length: 12, beam: 4 }, parts: [{ key: 'length' }, { key: 'beam' }], type: 'decimal' });

    edit.start();
    edit.setDraft('beam', '4,5');
    edit.commit();

    assert.deepEqual(emitted, [['save', { length: 12, beam: 4.5 }]]);
    assert.deepEqual(edit.view().previous, { length: 12, beam: 4 });
});

test('a finished write closes the editor, a failed one keeps it', () => {
    const { edit, settings } = mount({ autoStart: true });

    edit.mount();
    settings.saving = true;
    edit.sync();
    settings.error = 'The berth is taken';
    settings.saving = false;
    edit.sync();
    assert.equal(edit.view().editing, true);

    settings.error = '';
    settings.saving = true;
    edit.sync();
    assert.equal(edit.view().editing, true);

    settings.saving = false;
    edit.sync();
    assert.equal(edit.view().editing, false);
});
