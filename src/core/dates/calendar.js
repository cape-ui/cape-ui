import { formatDisplay, intoBounds, monthGrid, sameDay } from '../format/dateTime.js';

export const GRID_MOVES = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

export function dayAllowed(date, min, max) {
    const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
    const endOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);

    return (!min || endOfDay >= min) && (!max || startOfDay <= max);
}

export function shiftedMonth(year, month, by) {
    const next = new Date(year, month + by, 1);

    return { viewYear: next.getFullYear(), viewMonth: next.getMonth() };
}

export function daysLater(date, days) {
    const next = new Date(date);

    next.setDate(next.getDate() + days);

    return next;
}

/**
 * The day the Tab key stops at: `day` while the `count` months from `month` on show it and it can be
 * chosen, otherwise its counterpart in the first of them. Null when none of their days can be chosen.
 */
export function tabStopDay(day, { year, month, count, min, max }) {
    const isShown = (date) => date >= new Date(year, month, 1) && date < new Date(year, month + count, 1) && dayAllowed(date, min, max);

    if (day && isShown(day)) {
        return day;
    }

    const lastOfMonth = new Date(year, month + 1, 0).getDate();
    const counterpart = intoBounds(new Date(year, month, Math.min(day?.getDate() ?? 1, lastOfMonth)), min, max);

    return isShown(counterpart) ? counterpart : null;
}

// Whole decades, so the page a year sits on is always the same one: 2020 – 2029, 2030 – 2039.
export function decadeOf(year) {
    return Math.floor(year / 10) * 10;
}

export function shortMonthNames(locale) {
    return Array.from({ length: 12 }, (_, month) => new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(2000, month, 1)));
}

export function createDayIds(prefix) {
    const uid = `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

    return (date) => `${uid}-${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

/**
 * The days of one month as the calendar draws them. `settings` needs `weekStart` and `locale`;
 * `marks` carries the `dayId` function, `today`, the `focused` day and the bounds `min` and `max`.
 */
export function dayCells(year, month, settings, marks) {
    return monthGrid(year, month, settings.weekStart).map((cell) => ({
        ...cell,
        id: marks.dayId(cell.date),
        day: cell.date.getDate(),
        label: formatDisplay(cell.date, 'date', settings.locale),
        focused: sameDay(cell.date, marks.focused),
        today: sameDay(cell.date, marks.today),
        allowed: dayAllowed(cell.date, marks.min, marks.max),
    }));
}

export function focusById(id) {
    if (typeof document !== 'undefined') {
        document.getElementById(id)?.focus();
    }
}

export function createViewportFit() {
    let seen = null;
    let width = 0;

    // Measured again only when one of `parts` changes, never on a resize: a picker that is open keeps its width. Opening is one of the parts.
    return (desired, parts) => {
        if (!seen || parts.some((part, index) => !Object.is(part, seen[index]))) {
            seen = parts;
            width = Math.min(desired, (typeof window === 'undefined' ? desired : window.innerWidth) - 32);
        }

        return width;
    };
}

export function withLazy(view, makers) {
    Object.entries(makers).forEach(([name, make]) => {
        Object.defineProperty(view, name, { enumerable: true, get: make });
    });

    return view;
}
