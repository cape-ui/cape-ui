import { formatDayRange, fromModel, intoBounds, monthName, sameDay, weekdayNames } from '../format/dateTime.js';
import { createStore, deferred } from '../state/store.js';
import {
    GRID_MOVES,
    createDayIds,
    createViewportFit,
    dayAllowed,
    dayCells,
    daysLater,
    focusById,
    shiftedMonth,
    tabStopDay,
    withLazy,
} from './calendar.js';
import { isInsideSpan, isSpanEnd, orderDays, pageTurnFor, paintedSpan, parseTypedRange, rangeModel, shortcutRange } from './dayRange.js';
import { createTypedText } from './typedText.js';

/**
 * The behaviour of a field for a span of days, free of any framework.
 *
 * `read` returns the current settings: `modelValue`, `min`, `max`, `shortcuts`, `months`,
 * `weekStart`, `locale` and `disabled`. `emit` receives the name of the event and the span as
 * `{ from, to }`. `afterRender` runs a callback once the framework has drawn the state it was
 * called in.
 *
 * @param {{read: () => object, emit: (name: string, value: {from: string|null, to: string|null}) => void, afterRender?: (callback: () => void) => void}} host
 */
export function createDateRangeField({ read, emit, afterRender = deferred }) {
    const today = new Date();
    const store = createStore({
        open: false,
        draftFrom: null,
        draftTo: null,
        hovered: null,
        viewYear: today.getFullYear(),
        viewMonth: today.getMonth(),
        focusedDay: null,
    });
    const typed = createTypedText({ identity: display, display });
    const dayId = createDayIds('drf');
    const fit = createViewportFit();

    function from() {
        return fromModel(read().modelValue?.from, 'date');
    }

    function to() {
        return fromModel(read().modelValue?.to, 'date');
    }

    function minDate() {
        return fromModel(read().min, 'date');
    }

    function maxDate() {
        return fromModel(read().max, 'date');
    }

    function display() {
        return formatDayRange(from(), to(), read().locale);
    }

    function pageCount() {
        return Math.max(1, read().months);
    }

    function tabStop() {
        const state = store.get();

        return tabStopDay(state.focusedDay, { year: state.viewYear, month: state.viewMonth, count: pageCount(), min: minDate(), max: maxDate() });
    }

    function painted() {
        const state = store.get();

        return paintedSpan(state.draftFrom, state.draftTo, state.hovered);
    }

    // The ends are solid and the days between a clear tint, stronger than a single date: a span has to read as one block. Today only a ring, the rest stay ghosts.
    function paint(cell, span, alone) {
        return {
            ...cell,
            end: cell.inMonth && isSpanEnd(cell.date, span),
            between: cell.inMonth && isInsideSpan(cell.date, span),
            // With more than one month on screen, a neighbouring day would stand twice.
            hidden: !cell.inMonth && !alone,
        };
    }

    function pages() {
        const settings = read();
        const state = store.get();
        const count = pageCount();
        const span = painted();
        const marks = { dayId, today: new Date(), focused: tabStop(), min: minDate(), max: maxDate() };

        return Array.from({ length: count }, (_, offset) => {
            const first = new Date(state.viewYear, state.viewMonth + offset, 1);

            return {
                year: first.getFullYear(),
                month: first.getMonth(),
                heading: monthName(settings.locale, first.getFullYear(), first.getMonth()),
                grid: dayCells(first.getFullYear(), first.getMonth(), settings, marks).map((cell) => paint(cell, span, count === 1)),
            };
        });
    }

    function popoverWidth() {
        const settings = read();
        const state = store.get();
        const desired = pageCount() * 288 + (settings.shortcuts.length ? 160 : 0);

        return fit(desired, [state.open, state.viewYear, state.viewMonth, settings.months, settings.locale, settings.weekStart, settings.shortcuts, settings.shortcuts.length]);
    }

    function view() {
        const state = store.get();
        const text = typed.read();

        return withLazy({
            open: state.open,
            text: text.text,
            mistyped: text.mistyped,
            hasValue: Boolean(from() || to()),
            display: display(),
            pageCount: pageCount(),
            canApply: Boolean(state.draftFrom),
            popoverWidth: popoverWidth(),
        }, {
            pages,
            weekdays: () => weekdayNames(read().locale, read().weekStart),
            footerText: () => formatDayRange(...painted(), read().locale),
        });
    }

    function publish(start, end) {
        emit('update:modelValue', rangeModel(start, end, minDate(), maxDate()));
    }

    function type(text) {
        typed.set({ text });
    }

    function commitTyped() {
        const { text } = typed.read();

        if (text === display()) {
            typed.set({ mistyped: false });

            return;
        }

        const parsed = parseTypedRange(text);

        if (parsed === undefined) {
            typed.set({ mistyped: true });

            return;
        }

        typed.set({ mistyped: false });
        publish(...(parsed ?? [null, null]));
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

    function show() {
        if (read().disabled) {
            return;
        }

        const start = from();
        const end = to();
        // An empty field opens where a choice is possible, not on a today outside its bounds.
        const shown = start ?? intoBounds(new Date(), minDate(), maxDate());

        store.set({
            draftFrom: start ? new Date(start) : null,
            draftTo: end ? new Date(end) : null,
            hovered: null,
            viewYear: shown.getFullYear(),
            viewMonth: shown.getMonth(),
            focusedDay: new Date(shown),
            open: true,
        });
    }

    function close() {
        store.set({ open: false });
    }

    function toggle() {
        store.get().open ? close() : show();
    }

    function press() {
        if (!read().disabled) {
            toggle();
        }
    }

    function apply() {
        const state = store.get();

        publish(state.draftFrom, state.draftTo ?? state.draftFrom);
        close();
    }

    function clear() {
        publish(null, null);
        close();
    }

    function shiftMonth(by) {
        store.set(shiftedMonth(store.get().viewYear, store.get().viewMonth, by));
    }

    function hover(date) {
        store.set({ hovered: date });
    }

    function pickDay(date) {
        if (!dayAllowed(date, minDate(), maxDate())) {
            return;
        }

        const state = store.get();

        if (!state.draftFrom || state.draftTo) {
            store.set({ focusedDay: new Date(date), draftFrom: new Date(date), draftTo: null });

            return;
        }

        const [draftFrom, draftTo] = orderDays(state.draftFrom, new Date(date));

        store.set({ focusedDay: new Date(date), draftFrom, draftTo });
    }

    function moveFocus(days) {
        const state = store.get();
        const next = intoBounds(daysLater(tabStop() ?? state.draftFrom ?? new Date(), days), minDate(), maxDate());

        store.set({ focusedDay: next, ...pageTurnFor(next, state.viewYear, state.viewMonth, pageCount()) });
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

    function isShortcutActive(shortcut) {
        const range = shortcutRange(shortcut);

        return Boolean(range) && sameDay(range[0], from()) && sameDay(range[1] ?? range[0], to());
    }

    function pickShortcut(shortcut) {
        const range = shortcutRange(shortcut);

        if (!range) {
            return;
        }

        publish(range[0], range[1]);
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
        press,
        apply,
        clear,
        shiftMonth,
        hover,
        pickDay,
        gridKeydown,
        isShortcutActive,
        pickShortcut,
    };
}
