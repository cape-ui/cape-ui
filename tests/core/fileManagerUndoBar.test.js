import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { createUndoBar } from '../../src/core/filemanager/undoBar.js';

function bar() {
    const settings = { notice: null };
    const emitted = [];
    const undoBar = createUndoBar({ read: () => settings, emit: (name) => emitted.push(name) });

    return { undoBar, settings, emitted };
}

test('a notice is taken away after eight seconds', () => {
    mock.timers.enable({ apis: ['setTimeout'] });
    const { undoBar, settings, emitted } = bar();

    settings.notice = { id: 1, message: 'Berth 4 moved to trash' };
    undoBar.sync();
    mock.timers.tick(7999);
    assert.deepEqual(emitted, []);
    mock.timers.tick(1);
    assert.deepEqual(emitted, ['close']);
    mock.timers.reset();
});

test('the pointer resting on it holds it, and the time starts over on leaving', () => {
    mock.timers.enable({ apis: ['setTimeout'] });
    const { undoBar, settings, emitted } = bar();

    settings.notice = { id: 1, message: 'Berth 4 moved to trash' };
    undoBar.sync();
    mock.timers.tick(5000);
    undoBar.setHovered(true);
    mock.timers.tick(20000);
    assert.deepEqual(emitted, []);

    undoBar.setHovered(false);
    mock.timers.tick(7999);
    assert.deepEqual(emitted, []);
    mock.timers.tick(1);
    assert.deepEqual(emitted, ['close']);
    mock.timers.reset();
});

test('nothing is scheduled without a notice, and leaving ends the wait', () => {
    mock.timers.enable({ apis: ['setTimeout'] });
    const { undoBar, settings, emitted } = bar();

    undoBar.sync();
    mock.timers.tick(9000);
    settings.notice = { id: 2, message: 'Renamed to Slipways' };
    undoBar.sync();
    undoBar.destroy();
    mock.timers.tick(9000);

    assert.deepEqual(emitted, []);
    mock.timers.reset();
});

test('a notice that follows one taken away under the pointer still times out', () => {
    mock.timers.enable({ apis: ['setTimeout'] });
    const { undoBar, settings, emitted } = bar();

    settings.notice = { id: 1, message: 'Berth 4 moved to trash' };
    undoBar.sync();
    undoBar.setHovered(true);
    settings.notice = null;
    undoBar.sync();

    settings.notice = { id: 2, message: 'Slipway 7 moved to trash' };
    undoBar.sync();
    mock.timers.tick(8000);

    assert.deepEqual(emitted, ['close']);
    mock.timers.reset();
});
