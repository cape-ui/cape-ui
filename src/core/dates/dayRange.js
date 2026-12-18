import { fromModel, parseTyped, sameDay, withinBounds } from '../format/dateTime.js';

export function toDay(date) {
    if (!date) return null;

    const pad = (n) => String(n).padStart(2, '0');

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function orderDays(a, b) {
    if (!a || !b) return [a ?? b ?? null, a && b ? b : null];

    return a.getTime() <= b.getTime() ? [a, b] : [b, a];
}

/** The span a field hands out for two days: in order, and without a day outside the bounds. */
export function rangeModel(start, end, min, max) {
    const [first, last] = orderDays(start, end);
    const from = first && !withinBounds(first, min, max) ? null : first;
    const to = last && !withinBounds(last, min, max) ? null : last;

    return { from: toDay(from), to: toDay(to ?? from) };
}

/**
 * A typed span such as `8.9. – 16.9.2026` as its two days. Null for an empty text, undefined
 * for one that cannot be read.
 */
export function parseTypedRange(text) {
    const raw = text.trim();

    if (raw === '') {
        return null;
    }

    // A dash between two spaces or an en dash separates the days; a bare hyphen may belong to an ISO date.
    const parts = raw.split(/\s+[–-]\s+|–/).map((part) => part.trim()).filter(Boolean).slice(0, 2);
    const parsed = parts.map((part) => parseTyped(part, 'date'));

    if (parsed.length === 0 || parsed.some((day) => day === undefined || day === null)) {
        return undefined;
    }

    return [parsed[0], parsed[1] ?? parsed[0]];
}

/** The span the calendar paints: the draft, or the draft's start up to the day under the pointer. */
export function paintedSpan(draftFrom, draftTo, hovered) {
    if (!draftFrom) return [null, null];
    if (draftTo) return [draftFrom, draftTo];

    return hovered ? orderDays(draftFrom, hovered) : [draftFrom, draftFrom];
}

export function isSpanEnd(date, span) {
    return sameDay(date, span[0]) || sameDay(date, span[1]);
}

export function isInsideSpan(date, span) {
    const [start, end] = span;

    return Boolean(start && end) && date.getTime() > start.getTime() && date.getTime() < end.getTime();
}

/** The two days a shortcut stands for: its own `from` and `to`, or what its `range()` returns. */
export function shortcutRange(shortcut) {
    const raw = typeof shortcut.range === 'function' ? shortcut.range() : shortcut;
    const toDate = (value) => (value instanceof Date ? value : fromModel(value, 'date'));
    const start = toDate(raw?.from);
    const end = toDate(raw?.to);

    return start || end ? orderDays(start, end ?? start) : null;
}

/** Where the calendar has to turn to so a day is on one of its `count` months; null while it already is. */
export function pageTurnFor(day, viewYear, viewMonth, count) {
    const last = new Date(viewYear, viewMonth + count - 1, 1);
    const before = day < new Date(viewYear, viewMonth, 1);
    const after = day.getFullYear() > last.getFullYear() || (day.getFullYear() === last.getFullYear() && day.getMonth() > last.getMonth());

    if (!before && !after) {
        return null;
    }

    const first = new Date(day.getFullYear(), after ? day.getMonth() - (count - 1) : day.getMonth(), 1);

    return { viewYear: first.getFullYear(), viewMonth: first.getMonth() };
}
