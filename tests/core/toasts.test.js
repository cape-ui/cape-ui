import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { createToastQueue } from '../../src/core/overlays/toasts.js';

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

test('a plain sentence becomes a neutral message, oldest first', () => {
    const toasts = createToastQueue();

    toasts.show({ message: 'Berth 4 is free again', duration: 0 });
    toasts.show({ variant: 'danger', title: 'Storm warning', message: 'All boats stay in the harbour', duration: 0 });

    assert.deepEqual(toasts.items(), [
        { id: 1, variant: 'neutral', title: '', message: 'Berth 4 is free again', duration: 0 },
        { id: 2, variant: 'danger', title: 'Storm warning', message: 'All boats stay in the harbour', duration: 0 },
    ]);
});

test('an unknown kind falls back to neutral and trouble stays longer than success', () => {
    mock.timers.enable({ apis: ['setTimeout'] });

    const toasts = createToastQueue();

    toasts.show({ variant: 'foghorn', message: 'Low tide at six', duration: 0 });
    const saved = toasts.success('Tide table saved');
    const failed = toasts.danger('The slipway is blocked', 'Launch failed');
    const [fallback, success, danger] = toasts.items();

    assert.equal(fallback.variant, 'neutral');
    assert.equal(success.duration, 5000);
    assert.equal(danger.duration, 10000);
    assert.equal(danger.title, 'Launch failed');

    mock.timers.tick(5000);
    assert.deepEqual(toasts.items().map((toast) => toast.id), [1, failed]);
    assert.notEqual(saved, failed);

    toasts.clear();
    assert.deepEqual(toasts.items(), []);
    mock.timers.reset();
});

test('a message leaves on its own and tells every listener', async () => {
    const toasts = createToastQueue();
    const counts = [];

    toasts.subscribe((state) => counts.push(state.items.length));
    toasts.show({ message: 'Ferry delayed', duration: 10 });
    await wait(40);

    assert.deepEqual(counts, [1, 0]);
});

test('dismissing takes one message away and leaves the rest', () => {
    const toasts = createToastQueue();
    const first = toasts.show({ message: 'Mooring booked', duration: 0 });

    toasts.show({ message: 'Harbour fee paid', duration: 0 });
    toasts.dismiss(first);

    assert.deepEqual(toasts.items().map((toast) => toast.message), ['Harbour fee paid']);
});

test('a message taken away by hand leaves no clock running', () => {
    mock.timers.enable({ apis: ['setTimeout'] });

    const toasts = createToastQueue();
    const changes = [];

    toasts.dismiss(toasts.success('Tide table saved'));
    toasts.danger('The slipway is blocked');
    toasts.clear();
    toasts.subscribe(() => changes.push('changed'));
    mock.timers.tick(20000);

    assert.deepEqual(changes, []);
    mock.timers.reset();
});

test('an action runs once on its button and takes the message away', () => {
    const toasts = createToastQueue();
    const runs = [];
    const id = toasts.show({ variant: 'success', message: 'Berth 4 released', duration: 0, action: { label: 'Undo', run: () => runs.push(toasts.items().length) } });

    assert.equal(toasts.items()[0].action.label, 'Undo');
    toasts.act(id);
    toasts.act(id);

    assert.deepEqual(runs, [0]);
    assert.deepEqual(toasts.items(), []);
});

test('an action without a label or a function is left out', () => {
    const toasts = createToastQueue();

    toasts.show({ message: 'Tide table updated', duration: 0, action: { label: 'Open' } });
    toasts.show({ message: 'Tide table updated', duration: 0, action: { label: '', run() {} } });

    assert.deepEqual(toasts.items().map((item) => 'action' in item), [false, false]);
});


test('a message keeps a colour of its own and drops an empty one', () => {
    const toasts = createToastQueue();

    toasts.show({ message: 'Regatta starts at ten', color: 'linear-gradient(90deg, #0ea5e9, #db2777)', duration: 0 });
    toasts.show({ message: 'No colour', color: '', duration: 0 });

    const [painted, plain] = toasts.items();

    assert.equal(painted.color, 'linear-gradient(90deg, #0ea5e9, #db2777)');
    assert.equal('color' in plain, false);
});
