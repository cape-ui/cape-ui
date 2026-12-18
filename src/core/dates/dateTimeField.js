import {
    formatDisplay,
    fromModel,
    intoBounds,
    minuteOptions,
    monthName,
    parseTyped,
    sameDay,
    snapMinutes,
    toModel,
    weekdayNames,
    withinBounds,
} from '../format/dateTime.js';
import { createStore, deferred } from '../state/store.js';
import {
    GRID_MOVES,
    createDayIds,
    createViewportFit,
    dayAllowed,
    dayCells,
    daysLater,
    decadeOf,
    focusById,
    shiftedMonth,
    shortMonthNames,
    tabStopDay,
    withLazy,
} from './calendar.js';
import { HOURS, centreSelected, clockMove, steppedOption } from './clock.js';
import { createTypedText } from './typedText.js';

const PANELS_AFTER = { days: 'months', months: 'years', years: 'days' };

/** The moment a shortcut stands for; its `value` is a Date, a model string or a function returning either. */
export function shortcutDate(shortcut, mode) {
    const raw = typeof shortcut.value === 'function' ? shortcut.value() : shortcut.value;
    const date = raw instanceof Date ? raw : fromModel(raw, mode);

    return date && !Number.isNaN(date.getTime()) ? date : null;
}

export function pickerWidth(mode) {
    // The clock alone still needs room for its footer.
    return mode !== 'time' ? 288 + (mode !== 'date' ? 137 : 0) : 216;
}

/**
 * The behaviour of a field for a moment, a day or a time of day, free of any framework.
 *
 * `read` returns the current settings: `modelValue`, `mode`, `minuteStep`, `min`, `max`,
 * `weekStart`, `locale` and `disabled`. `emit` receives the name of the event and the value in
 * the format of the mode. `elements` returns the rendered `hours` and `minutes` columns once
 * they exist. `afterRender` runs a callback once the framework has drawn the state it was
 * called in.
 *
 * @param {{read: () => object, emit: (name: string, value: string|null) => void, elements?: {hours?: () => HTMLElement|null, minutes?: () => HTMLElement|null}, afterRender?: (callback: () => void) => void}} host
 */
export function createDateTimeField({ read, emit, elements = {}, afterRender = deferred }) {
    const today = new Date();
    const store = createStore({
        open: false,
        draft: null,
        viewYear: today.getFullYear(),
        viewMonth: today.getMonth(),
        focusedDay: null,
        panel: 'days',
        yearPage: null,
    });
    const typed = createTypedText({ identity, display });
    const dayId = createDayIds('dtf');
    const fit = createViewportFit();

    function value() {
        return fromModel(read().modelValue, read().mode);
    }

    function minDate() {
        return fromModel(read().min, read().mode);
    }

    function maxDate() {
        return fromModel(read().max, read().mode);
    }

    function identity() {
        return value() ? `${read().mode} ${read().modelValue}` : null;
    }

    function display() {
        return formatDisplay(value(), read().mode, read().locale);
    }

    function years() {
        const state = store.get();
        const first = state.yearPage ?? decadeOf(state.viewYear);

        return Array.from({ length: 10 }, (_, index) => first + index);
    }

    function title() {
        const state = store.get();
        const page = years();

        if (state.panel === 'years') {
            return `${page[0]} – ${page[page.length - 1]}`;
        }

        return state.panel === 'months' ? state.viewYear : monthName(read().locale, state.viewYear, state.viewMonth);
    }

    function tabStop() {
        const state = store.get();

        return tabStopDay(state.focusedDay, { year: state.viewYear, month: state.viewMonth, count: 1, min: minDate(), max: maxDate() });
    }

    function days() {
        const settings = read();
        const state = store.get();
        const marks = { dayId, today: new Date(), focused: tabStop(), min: minDate(), max: maxDate() };

        return dayCells(state.viewYear, state.viewMonth, settings, marks)
            .map((cell) => ({ ...cell, chosen: sameDay(cell.date, state.draft) }));
    }

    function view() {
        const settings = read();
        const state = store.get();
        const text = typed.read();

        return withLazy({
            open: state.open,
            text: text.text,
            mistyped: text.mistyped,
            hasValue: Boolean(value()),
            hasCalendar: settings.mode !== 'time',
            hasClock: settings.mode !== 'date',
            panel: state.panel,
            viewYear: state.viewYear,
            viewMonth: state.viewMonth,
            years: years(),
            hours: HOURS,
            minutes: minuteOptions(settings.minuteStep),
            draftHour: state.draft?.getHours() ?? null,
            draftMinute: state.draft?.getMinutes() ?? null,
            popoverWidth: fit(pickerWidth(settings.mode), [state.open, settings.mode]),
        }, {
            title,
            days,
            weekdays: () => weekdayNames(read().locale, read().weekStart),
            monthNames: () => shortMonthNames(read().locale),
            draftText: () => formatDisplay(store.get().draft, read().mode, read().locale),
        });
    }

    function publish(date) {
        const settings = read();
        const clamped = date && settings.mode !== 'time' && !withinBounds(date, minDate(), maxDate()) ? null : date;

        emit('update:modelValue', toModel(clamped, settings.mode));
        typed.set({ text: formatDisplay(clamped, settings.mode, settings.locale) });
    }

    function type(text) {
        typed.set({ text });
    }

    function commitTyped() {
        const { text } = typed.read();

        // The display wording is not a typed shape, so an untouched field is left alone.
        if (text === display()) {
            typed.set({ mistyped: false });

            return;
        }

        const parsed = parseTyped(text, read().mode, value());

        if (parsed === undefined) {
            typed.set({ mistyped: true });

            return;
        }

        typed.set({ mistyped: false });
        publish(parsed);
    }

    function keydown(event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            commitTyped();
        }

        if (event.key === 'ArrowDown' && !store.get().open) {
            event.preventDefault();
            show();
        }
    }

    function defaultDraft() {
        const settings = read();
        const date = new Date();

        date.setSeconds(0, 0);
        date.setMinutes(snapMinutes(date.getMinutes(), settings.minuteStep));

        if (settings.mode === 'date') {
            date.setHours(0, 0, 0, 0);
        }

        // An empty field opens where a choice is possible, not on a today outside its bounds.
        return settings.mode === 'time' ? date : intoBounds(date, minDate(), maxDate());
    }

    function scrollClockIntoView() {
        [elements.hours?.(), elements.minutes?.()].forEach(centreSelected);
    }

    function show() {
        if (read().disabled) {
            return;
        }

        const start = value() ?? defaultDraft();

        store.set({
            draft: new Date(start),
            viewYear: start.getFullYear(),
            viewMonth: start.getMonth(),
            focusedDay: new Date(start),
            panel: 'days',
            open: true,
        });
        afterRender(scrollClockIntoView);
    }

    function close() {
        store.set({ open: false });
    }

    function toggle() {
        store.get().open ? close() : show();
    }

    function apply() {
        publish(store.get().draft);
        close();
    }

    function clear() {
        publish(null);
        close();
    }

    function shiftMonth(by) {
        store.set(shiftedMonth(store.get().viewYear, store.get().viewMonth, by));
    }

    function toggleHeading() {
        const panel = PANELS_AFTER[store.get().panel];

        store.set(panel === 'years' ? { panel, yearPage: decadeOf(store.get().viewYear) } : { panel });
    }

    function shiftView(by) {
        const state = store.get();

        if (state.panel === 'days') {
            shiftMonth(by);
        } else if (state.panel === 'months') {
            store.set({ viewYear: state.viewYear + by });
        } else {
            store.set({ yearPage: (state.yearPage ?? decadeOf(state.viewYear)) + by * 10 });
        }
    }

    function pickDay(date) {
        if (!dayAllowed(date, minDate(), maxDate())) {
            return;
        }

        const next = new Date(store.get().draft ?? defaultDraft());

        next.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
        store.set({ draft: next, focusedDay: new Date(date) });

        if (read().mode === 'date') {
            apply();
        }
    }

    // Brings the calendar back to this month first, otherwise picking today from another month or the year page shows nothing.
    function goToday() {
        const now = new Date();

        store.set({ panel: 'days', viewYear: now.getFullYear(), viewMonth: now.getMonth() });
        pickDay(now);
    }

    function pickMonth(month) {
        store.set({ viewMonth: month, panel: 'days' });
    }

    function pickYear(year) {
        store.set({ viewYear: year, panel: 'months' });
    }

    function moveFocus(days) {
        const state = store.get();
        const next = intoBounds(daysLater(tabStop() ?? state.draft ?? new Date(), days), minDate(), maxDate());

        store.set({ focusedDay: next, viewYear: next.getFullYear(), viewMonth: next.getMonth() });
        afterRender(() => focusById(dayId(next)));
    }

    function gridKeydown(event) {
        if (GRID_MOVES[event.key] !== undefined) {
            event.preventDefault();
            moveFocus(GRID_MOVES[event.key]);
        }

        if (event.key === 'Enter' && tabStop()) {
            event.preventDefault();
            pickDay(tabStop());
        }
    }

    function setHour(hour) {
        const next = new Date(store.get().draft ?? defaultDraft());

        next.setHours(hour);
        store.set({ draft: next });
    }

    function setMinute(minute) {
        const next = new Date(store.get().draft ?? defaultDraft());

        next.setMinutes(minute, 0, 0);
        store.set({ draft: next });
    }

    function clockKeydown(event, options, current, set) {
        const move = clockMove(event.key);

        if (move === undefined) {
            return;
        }

        event.preventDefault();
        set(steppedOption(options, current, move));
        afterRender(scrollClockIntoView);
    }

    function hourKeydown(event) {
        clockKeydown(event, HOURS, store.get().draft?.getHours() ?? null, setHour);
    }

    function minuteKeydown(event) {
        clockKeydown(event, minuteOptions(read().minuteStep), store.get().draft?.getMinutes() ?? null, setMinute);
    }

    function pickShortcut(shortcut) {
        const date = shortcutDate(shortcut, read().mode);

        if (!date) {
            return;
        }

        publish(date);
        close();
    }

    function subscribe(listener) {
        const stops = [store.subscribe(listener), typed.subscribe(listener)];

        return () => stops.forEach((stop) => stop());
    }

    return {
        view,
        subscribe,
        destroy() {},
        type,
        commitTyped,
        keydown,
        show,
        close,
        toggle,
        apply,
        clear,
        shiftView,
        toggleHeading,
        goToday,
        pickDay,
        pickMonth,
        pickYear,
        gridKeydown,
        setHour,
        setMinute,
        hourKeydown,
        minuteKeydown,
        pickShortcut,
    };
}
