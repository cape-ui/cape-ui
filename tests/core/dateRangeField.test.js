import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createDateRangeField } from '../../src/core/dates/dateRangeField.js';
import { isInsideSpan, isSpanEnd, orderDays, pageTurnFor, paintedSpan, parseTypedRange, rangeModel, shortcutRange, toDay } from '../../src/core/dates/dayRange.js';

function mount(overrides = {}) {
    const settings = { modelValue: { from: null, to: null }, min: null, max: null, shortcuts: [], months: 2, weekStart: 1, locale: 'en-GB', disabled: false, ...overrides };
    const emitted = [];
    const field = createDateRangeField({
        read: () => settings,
        emit: (name, value) => {
            emitted.push(value);
            settings.modelValue = value;
        },
        afterRender: (callback) => callback(),
    });

    return { field, settings, emitted };
}

const key = (name) => ({ key: name, preventDefault() {} });
const day = (year, month, date) => new Date(year, month - 1, date);
const REGATTA = { from: '2026-09-08', to: '2026-09-16' };

test('two clicks make a span and the footer applies it', () => {
    const { field, emitted } = mount();

    field.show();
    assert.equal(field.view().canApply, false);

    field.pickDay(day(2026, 9, 16));
    assert.equal(field.view().canApply, true);
    field.pickDay(day(2026, 9, 8));
    assert.deepEqual(emitted, []);
    assert.match(field.view().footerText, /^8 – 16 Sept? 2026$/);

    field.apply();
    assert.deepEqual(emitted, [REGATTA]);
    assert.equal(field.view().open, false);
    assert.equal(field.view().hasValue, true);
});

test('a third click starts a new span, and one day alone is applied as a span of one', () => {
    const { field, emitted } = mount({ modelValue: REGATTA });

    field.show();
    field.pickDay(day(2026, 9, 20));
    field.apply();

    assert.deepEqual(emitted, [{ from: '2026-09-20', to: '2026-09-20' }]);
});

test('the calendar paints the ends, the days between and the day under the pointer', () => {
    const { field } = mount({ modelValue: REGATTA });

    field.show();

    const september = field.view().pages[0];

    assert.equal(field.view().pages.length, 2);
    assert.equal(field.view().pageCount, 2);
    assert.match(september.heading, /September 2026/);
    assert.deepEqual(september.grid.filter((cell) => cell.end).map((cell) => cell.day), [8, 16]);
    assert.deepEqual(september.grid.filter((cell) => cell.between).map((cell) => cell.day), [9, 10, 11, 12, 13, 14, 15]);
    assert.equal(september.grid.filter((cell) => cell.hidden).length, september.grid.filter((cell) => !cell.inMonth).length);

    field.pickDay(day(2026, 9, 20));
    field.hover(day(2026, 9, 23));
    assert.deepEqual(field.view().pages[0].grid.filter((cell) => cell.end).map((cell) => cell.day), [20, 23]);

    field.hover(null);
    assert.deepEqual(field.view().pages[0].grid.filter((cell) => cell.end).map((cell) => cell.day), [20]);
});

test('one month alone shows the neighbouring days', () => {
    const { field } = mount({ months: 1, modelValue: REGATTA });

    field.show();
    assert.equal(field.view().pages[0].grid.some((cell) => cell.hidden), false);
    assert.equal(field.view().popoverWidth, 288 - 32);
});

test('a typed span is read, ordered and published', () => {
    const { field, emitted } = mount();

    field.type('16.9.2026 – 8.9.2026');
    field.keydown(key('Enter'));
    assert.deepEqual(emitted, [REGATTA]);
    assert.equal(field.view().mistyped, false);

    field.type('neap tide');
    field.commitTyped();
    assert.equal(field.view().mistyped, true);
    assert.deepEqual(emitted, [REGATTA]);

    field.type('');
    field.commitTyped();
    assert.deepEqual(emitted, [REGATTA, { from: null, to: null }]);
    assert.equal(field.view().mistyped, false);
});

test('a shortcut applies at once and reads as active while the span matches', () => {
    const springs = { label: 'Spring tides', range: () => ({ from: day(2026, 9, 21), to: '2026-09-25' }) };
    const { field, emitted } = mount({ shortcuts: [springs] });

    field.show();
    assert.equal(field.isShortcutActive(springs), false);
    field.pickShortcut(springs);

    assert.deepEqual(emitted, [{ from: '2026-09-21', to: '2026-09-25' }]);
    assert.equal(field.isShortcutActive(springs), true);
    assert.equal(field.view().open, false);
});

test('the keyboard moves the focused day, turns the pages and picks', () => {
    const { field } = mount({ modelValue: { from: '2026-10-30', to: '2026-10-30' } });

    field.show();
    assert.equal(field.view().pages[0].month, 9);

    field.gridKeydown(key('ArrowDown'));
    assert.equal(field.view().pages[0].month, 9);
    for (let weeks = 0; weeks < 6; weeks++) {
        field.gridKeydown(key('ArrowUp'));
    }

    assert.equal(field.view().pages[0].month, 8);

    field.gridKeydown(key('Enter'));
    assert.deepEqual(field.view().pages[0].grid.filter((cell) => cell.end).map((cell) => cell.day), [25]);
});

test('a locked field neither opens nor answers its trigger, and clearing empties the span', () => {
    const locked = mount({ disabled: true });

    locked.field.press();
    assert.equal(locked.field.view().open, false);

    const { field, emitted } = mount({ modelValue: REGATTA });

    field.press();
    assert.equal(field.view().open, true);
    field.clear();
    assert.deepEqual(emitted, [{ from: null, to: null }]);
    assert.equal(field.view().open, false);
});

test('the span as plain functions', () => {
    assert.equal(toDay(day(2026, 3, 4)), '2026-03-04');
    assert.equal(toDay(null), null);
    assert.deepEqual(orderDays(null, null), [null, null]);
    assert.deepEqual(orderDays(null, day(2026, 3, 4)), [day(2026, 3, 4), null]);
    assert.deepEqual(rangeModel(day(2026, 3, 9), day(2026, 3, 4), null, null), { from: '2026-03-04', to: '2026-03-09' });
    assert.deepEqual(rangeModel(day(2026, 3, 4), day(2026, 3, 9), day(2026, 3, 1), day(2026, 3, 6)), { from: '2026-03-04', to: '2026-03-04' });
    assert.deepEqual(rangeModel(day(2026, 2, 4), day(2026, 3, 5), day(2026, 3, 1), null), { from: null, to: '2026-03-05' });
    assert.equal(parseTypedRange('  '), null);
    assert.equal(parseTypedRange('8.9.2026 – ebb'), undefined);
    assert.deepEqual(parseTypedRange('2026-09-08 - 2026-09-16').map(toDay), ['2026-09-08', '2026-09-16']);
    assert.deepEqual(parseTypedRange('2026-09-08').map(toDay), ['2026-09-08', '2026-09-08']);
    assert.deepEqual(paintedSpan(null, null, day(2026, 3, 4)), [null, null]);
    assert.equal(isSpanEnd(day(2026, 3, 4), [day(2026, 3, 4), day(2026, 3, 9)]), true);
    assert.equal(isInsideSpan(day(2026, 3, 4), [day(2026, 3, 4), day(2026, 3, 9)]), false);
    assert.equal(isInsideSpan(day(2026, 3, 5), [day(2026, 3, 4), day(2026, 3, 9)]), true);
    assert.equal(shortcutRange({ label: 'No days' }), null);
    assert.deepEqual(shortcutRange({ from: '2026-03-09', to: '2026-03-04' }).map(toDay), ['2026-03-04', '2026-03-09']);
    assert.equal(pageTurnFor(day(2026, 3, 9), 2026, 2, 2), null);
    assert.deepEqual(pageTurnFor(day(2026, 5, 1), 2026, 2, 2), { viewYear: 2026, viewMonth: 3 });
    assert.deepEqual(pageTurnFor(day(2026, 2, 28), 2026, 2, 2), { viewYear: 2026, viewMonth: 1 });
});

test('turning the pages back across a new year keeps the month a month of the year', () => {
    assert.deepEqual(pageTurnFor(new Date(2027, 0, 20), 2026, 9, 2), { viewYear: 2026, viewMonth: 11 });
    assert.deepEqual(pageTurnFor(new Date(2026, 10, 3), 2027, 0, 2), { viewYear: 2026, viewMonth: 10 });
});

test('paging both months away leaves one day for the Tab key to stop at', () => {
    const { field } = mount({ modelValue: REGATTA });
    const stops = () => field.view().pages.flatMap((page) => page.grid).filter((cell) => cell.focused && !cell.hidden).map((cell) => [cell.date.getMonth() + 1, cell.date.getDate()]);

    field.show();
    assert.deepEqual(stops(), [[9, 8]]);
    field.shiftMonth(1);
    assert.deepEqual(stops(), [[10, 8]]);
    field.shiftMonth(1);
    assert.deepEqual(stops(), [[11, 8]]);
});
