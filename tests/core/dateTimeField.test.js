import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createViewportFit, dayAllowed, daysLater, decadeOf, shiftedMonth } from '../../src/core/dates/calendar.js';
import { clockMove, steppedOption, twoDigits } from '../../src/core/dates/clock.js';
import { createDateTimeField, pickerWidth, shortcutDate } from '../../src/core/dates/dateTimeField.js';
import { createTypedText } from '../../src/core/dates/typedText.js';

function mount(overrides = {}) {
    const settings = { modelValue: null, mode: 'date', minuteStep: 5, min: null, max: null, weekStart: 1, locale: 'en-GB', disabled: false, ...overrides };
    const emitted = [];
    const field = createDateTimeField({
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

test('a typed day is published in the model format and shown in words', () => {
    const { field, emitted } = mount();

    field.type('8.9.2026');
    assert.equal(field.view().text, '8.9.2026');

    field.keydown(key('Enter'));
    assert.deepEqual(emitted, ['2026-09-08']);
    assert.match(field.view().text, /^Tue,? 8 Sept? 2026$/);
    assert.equal(field.view().mistyped, false);
    assert.equal(field.view().hasValue, true);
});

test('a text that is no date is marked and published nowhere', () => {
    const { field, emitted } = mount({ modelValue: '2026-09-08' });

    field.type('high tide');
    field.commitTyped();

    assert.equal(field.view().mistyped, true);
    assert.equal(field.view().text, 'high tide');
    assert.deepEqual(emitted, []);
});

test('a new value from outside replaces the typed text and the mark', () => {
    const { field, settings } = mount({ modelValue: '2026-09-08' });

    field.type('high tide');
    field.commitTyped();
    settings.modelValue = '2026-09-09';

    assert.equal(field.view().mistyped, false);
    assert.match(field.view().text, /^Wed, 9 Sep/);
});

test('an untouched field is left alone and an emptied one publishes nothing picked', () => {
    const { field, emitted } = mount({ modelValue: '2026-09-08' });

    field.commitTyped();
    assert.deepEqual(emitted, []);

    field.type('');
    field.commitTyped();
    assert.deepEqual(emitted, [null]);
    assert.equal(field.view().hasValue, false);
});

test('a typed day outside the bounds is published as nothing', () => {
    const { field, emitted } = mount({ min: '2026-09-01', max: '2026-09-30' });

    field.type('2.10.2026');
    field.commitTyped();

    assert.deepEqual(emitted, [null]);
    assert.equal(field.view().text, '');
});

test('the calendar opens on the value and a day applies at once in date mode', () => {
    const { field, emitted } = mount({ modelValue: '2026-09-08' });

    field.keydown(key('ArrowDown'));
    assert.equal(field.view().open, true);
    assert.equal(field.view().viewMonth, 8);
    assert.equal(field.view().viewYear, 2026);

    const cells = field.view().days;

    assert.equal(cells.length, 42);
    assert.equal(cells[0].date.getDay(), 1);
    assert.deepEqual(cells.filter((cell) => cell.chosen).map((cell) => cell.day), [8]);
    assert.deepEqual(cells.filter((cell) => cell.focused).map((cell) => cell.day), [8]);
    assert.match(cells.find((cell) => cell.chosen).label, /8 Sep/);

    field.pickDay(day(2026, 9, 17));
    assert.deepEqual(emitted, ['2026-09-17']);
    assert.equal(field.view().open, false);
});

test('an empty field opens inside its bounds and refuses a day outside them', () => {
    const { field, emitted } = mount({ min: '2031-03-10', max: '2031-03-20' });

    field.show();
    assert.equal(field.view().viewYear, 2031);
    assert.equal(field.view().viewMonth, 2);
    assert.equal(field.view().days.find((cell) => cell.inMonth && cell.day === 9).allowed, false);
    assert.equal(field.view().days.find((cell) => cell.inMonth && cell.day === 10).allowed, true);

    field.pickDay(day(2031, 3, 25));
    assert.deepEqual(emitted, []);
    assert.equal(field.view().open, true);
});

test('a locked field does not open', () => {
    const { field } = mount({ disabled: true });

    field.toggle();
    assert.equal(field.view().open, false);
});

test('the arrow keys move the focused day and turn the page with it', () => {
    const { field, emitted } = mount({ modelValue: '2026-09-29' });

    field.show();
    field.gridKeydown(key('ArrowDown'));
    assert.equal(field.view().viewMonth, 9);
    assert.deepEqual(field.view().days.filter((cell) => cell.focused).map((cell) => cell.day), [6]);

    field.gridKeydown(key('ArrowLeft'));
    field.gridKeydown(key('Enter'));
    assert.deepEqual(emitted, ['2026-10-05']);
});

test('the heading steps from days to months to years and back', () => {
    const { field } = mount({ modelValue: '2026-09-08' });

    field.show();
    assert.match(String(field.view().title), /September 2026/);

    field.toggleHeading();
    assert.equal(field.view().panel, 'months');
    assert.equal(field.view().title, 2026);
    assert.equal(field.view().monthNames.length, 12);

    field.toggleHeading();
    assert.equal(field.view().title, '2020 – 2029');
    field.shiftView(1);
    assert.deepEqual(field.view().years, [2030, 2031, 2032, 2033, 2034, 2035, 2036, 2037, 2038, 2039]);

    field.pickYear(2034);
    assert.equal(field.view().panel, 'months');
    field.shiftView(-1);
    assert.equal(field.view().viewYear, 2033);

    field.pickMonth(0);
    assert.equal(field.view().panel, 'days');
    field.shiftView(-1);
    assert.equal(field.view().viewMonth, 11);
    assert.equal(field.view().viewYear, 2032);
});

test('with a clock the choice is a draft until it is applied', () => {
    const { field, emitted } = mount({ mode: 'datetime', modelValue: new Date(2026, 8, 8, 14, 30).toISOString() });

    field.show();
    field.pickDay(day(2026, 9, 9));
    field.setHour(6);
    field.setMinute(45);

    assert.deepEqual(emitted, []);
    assert.equal(field.view().open, true);
    assert.equal(field.view().draftHour, 6);
    assert.equal(field.view().draftMinute, 45);
    assert.match(field.view().draftText, /9 Sep.* · 06:45$/);

    field.hourKeydown(key('ArrowDown'));
    field.minuteKeydown(key('ArrowUp'));
    field.apply();

    assert.deepEqual(emitted, [new Date(2026, 8, 9, 7, 40).toISOString()]);
    assert.equal(field.view().open, false);
});

test('a time of day needs no calendar', () => {
    const { field, emitted } = mount({ mode: 'time', modelValue: '06:15' });

    assert.equal(field.view().hasCalendar, false);
    assert.equal(field.view().text, '06:15');
    assert.equal(field.view().popoverWidth, 216 - 32);

    field.type('23:59');
    field.commitTyped();
    field.type('24:10');
    field.commitTyped();

    assert.deepEqual(emitted, ['23:59']);
    assert.equal(field.view().mistyped, true);
});

test('a shortcut publishes its moment and clearing empties the field', () => {
    const { field, emitted } = mount({ modelValue: '2026-09-08' });

    field.show();
    field.pickShortcut({ label: 'Spring tide', value: () => day(2026, 9, 21) });
    field.pickShortcut({ label: 'Nothing', value: 'ebb' });
    assert.deepEqual(emitted, ['2026-09-21']);

    field.clear();
    assert.deepEqual(emitted, ['2026-09-21', null]);
    assert.equal(field.view().open, false);
});

test('shortcuts, bounds and small steps as plain functions', () => {
    assert.equal(shortcutDate({ value: '2026-09-08' }, 'date').getDate(), 8);
    assert.equal(shortcutDate({ value: 'low water' }, 'date'), null);
    assert.equal(dayAllowed(day(2026, 9, 8), day(2026, 9, 8), day(2026, 9, 8)), true);
    assert.equal(dayAllowed(day(2026, 9, 7), day(2026, 9, 8), null), false);
    assert.deepEqual(shiftedMonth(2026, 11, 1), { viewYear: 2027, viewMonth: 0 });
    assert.equal(daysLater(day(2026, 9, 30), 7).getDate(), 7);
    assert.equal(decadeOf(2026), 2020);
    assert.equal(pickerWidth('datetime'), 425);
    assert.equal(pickerWidth('date'), 288);
    assert.equal(clockMove('ArrowUp'), -1);
    assert.equal(clockMove('Enter'), undefined);
    assert.equal(steppedOption([0, 15, 30, 45], 45, 1), 45);
    assert.equal(steppedOption([0, 15, 30, 45], 7, 1), 15);
    assert.equal(twoDigits(7), '07');
});

test('the width is measured again only when what it depends on changes', () => {
    const fit = createViewportFit();

    assert.equal(fit(288, ['date']), 256);
    assert.equal(fit(425, ['date']), 256);
    assert.equal(fit(425, ['datetime']), 393);
});

test('typed text follows the value until someone types', () => {
    const tide = { height: 4 };
    const typed = createTypedText({ identity: () => tide.height, display: () => `${tide.height} m` });
    let changes = 0;

    typed.subscribe(() => {
        changes++;
    });
    typed.set({ text: '5', mistyped: true });
    typed.set({ text: '5', mistyped: true });
    assert.deepEqual(typed.read(), { text: '5', mistyped: true });
    assert.equal(changes, 1);

    tide.height = 6;
    assert.deepEqual(typed.read(), { text: '6 m', mistyped: false });
});

test('the mark for today moves on past midnight', (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: new Date(2026, 11, 14, 23, 59) });

    const { field } = mount();
    const marked = () => field.view().days.filter((cell) => cell.today).map((cell) => cell.day);

    assert.deepEqual(marked(), [14]);

    t.mock.timers.tick(2 * 60 * 1000);

    assert.deepEqual(marked(), [15]);
});

test('a picker opened after the window became narrower takes the new width', () => {
    globalThis.window = { innerWidth: 1000 };

    const { field } = mount({ mode: 'time', modelValue: '06:15' });

    assert.equal(field.view().popoverWidth, 216);

    globalThis.window.innerWidth = 200;
    field.toggle();

    assert.equal(field.view().popoverWidth, 168);
    delete globalThis.window;
});

const stops = (cells) => cells.filter((cell) => cell.focused && cell.allowed).map((cell) => cell.date.getDate());

test('paging the calendar leaves one day for the Tab key to stop at', () => {
    const { field, emitted } = mount({ modelValue: '2027-01-31' });

    field.show();
    assert.deepEqual(stops(field.view().days), [31]);
    field.shiftView(1);
    assert.deepEqual(stops(field.view().days), [28]);
    field.gridKeydown(key('ArrowLeft'));
    field.gridKeydown(key('Enter'));
    assert.deepEqual(emitted, ['2027-02-27']);
});

test('the arrow keys stop at the bounds instead of losing the focus on a locked day', () => {
    const { field } = mount({ modelValue: '2027-01-12', min: '2027-01-10', max: '2027-01-20' });

    field.show();
    field.gridKeydown(key('ArrowUp'));
    assert.deepEqual(stops(field.view().days), [10]);
    field.gridKeydown(key('ArrowDown'));
    field.gridKeydown(key('ArrowDown'));
    assert.deepEqual(stops(field.view().days), [20]);
});
