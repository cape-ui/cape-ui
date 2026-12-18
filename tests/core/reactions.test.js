import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createReactions, everythingIn, setting } from '../../src/core/state/reactions.js';

test('a reaction runs when its value changed, with the value before', () => {
    const tide = { level: 2, gauge: 'north' };
    const seen = [];
    const reactions = createReactions();

    reactions.on([() => tide.level, () => tide.gauge], (value, before) => seen.push([value, before]));
    reactions.sync();
    assert.deepEqual(seen, []);

    tide.level = 3;
    reactions.sync();
    reactions.sync();
    assert.deepEqual(seen, [[[3, 'north'], [2, 'north']]]);
});

test('a reaction that changes what another follows is settled in the same round', async () => {
    const tide = { level: 2, warnings: 0, flags: 0 };
    const reactions = createReactions();

    reactions.on(() => tide.warnings, () => tide.flags++);
    reactions.on(() => tide.level, () => tide.warnings++);

    tide.level = 5;
    reactions.schedule();
    reactions.schedule();
    assert.equal(tide.flags, 0);

    await Promise.resolve();
    assert.deepEqual(tide, { level: 5, warnings: 1, flags: 1 });

    reactions.stop();
    tide.level = 6;
    reactions.sync();
    assert.equal(tide.warnings, 1);
});

test('only the settings are observed, as one flat list', () => {
    const harbour = { open: true, berths: ['north', 'south'] };
    const own = { lit: false };
    const reactions = createReactions();

    reactions.on(() => own.lit, () => {});
    reactions.onSetting(() => harbour.open, () => {});
    reactions.on([() => own.lit, setting(() => harbour.berths)], () => {});
    reactions.onSetting([() => harbour.open, () => harbour.berths.length], () => {});

    assert.deepEqual(reactions.observed(), [true, harbour.berths, true, 2]);
});

test('a list is followed as one value: a new one counts, a changed one does not', () => {
    const harbour = { berths: ['north', 'south'] };
    let runs = 0;
    const reactions = createReactions();

    reactions.onSetting(() => harbour.berths, () => runs++);

    harbour.berths.push('east');
    reactions.sync();
    assert.equal(runs, 0);

    harbour.berths = [...harbour.berths];
    reactions.sync();
    assert.equal(runs, 1);
});

test('an immediate reaction also runs on the first sync, with nothing before', () => {
    const lock = { open: false, width: 12 };
    const seen = [];
    const reactions = createReactions();

    reactions.onSetting(() => lock.open, (value, before) => seen.push(['open', value, before]), { immediate: true });
    reactions.onSetting(() => lock.width, (value, before) => seen.push(['width', value, before]));

    reactions.sync();
    reactions.sync();
    assert.deepEqual(seen, [['open', false, undefined]]);

    lock.open = true;
    lock.width = 14;
    reactions.sync();
    assert.deepEqual(seen, [['open', false, undefined], ['open', true, false], ['width', 14, 12]]);
});

test('a deep reaction follows what a value holds', () => {
    const table = { tides: [{ hour: 6, level: 2 }, { hour: 12, level: 4 }] };
    let runs = 0;
    const reactions = createReactions();

    reactions.onSetting(() => table.tides, () => runs++, { deep: true });

    table.tides[1].level = 5;
    reactions.sync();
    assert.equal(runs, 1);

    table.tides.push({ hour: 18, level: 3 });
    reactions.sync();
    reactions.sync();
    assert.equal(runs, 2);

    table.tides = table.tides.map((tide) => tide);
    reactions.sync();
    assert.equal(runs, 3);
    assert.ok(reactions.observed().includes(18));
});

test('everything in a value ends at what holds itself', () => {
    const boat = { name: 'Gannet' };

    boat.sister = boat;

    assert.deepEqual(everythingIn(boat), [boat, 2, 'name', 'Gannet', 'sister', boat]);
    assert.deepEqual(everythingIn('Gannet'), ['Gannet']);
});
