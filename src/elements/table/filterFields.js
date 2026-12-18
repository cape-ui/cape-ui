const LIST_SEPARATOR = ',';

const firstValues = new WeakMap();

function isTick(field) {
    return field.type === 'checkbox' && 'checked' in field;
}

function isSpan(value) {
    return Boolean(value) && typeof value === 'object' && 'from' in value && 'to' in value;
}

/** What a field filters by, as text for an address and a request; empty for a field that narrows nothing. */
export function filterValueOf(field) {
    if (isTick(field)) {
        return field.checked ? field.getAttribute('value') ?? '1' : '';
    }

    const { value } = field;

    if (value === null || value === undefined || value === false || ('emptyValue' in field && value === field.emptyValue)) {
        return '';
    }

    if (value === true) {
        return '1';
    }

    if (isSpan(value)) {
        return value.from || value.to ? [value.from ?? '', value.to ?? ''].join(LIST_SEPARATOR) : '';
    }

    return Array.isArray(value) ? value.join(LIST_SEPARATOR) : String(value);
}

/** Puts the text of a filter back into its field, in the kind of value the field holds. */
export function setFilterValue(field, text) {
    if (filterValueOf(field) === text) {
        return;
    }

    if (isTick(field)) {
        field.checked = text !== '';

        return;
    }

    const { value } = field;

    if (isSpan(value)) {
        const [from, to] = text.split(LIST_SEPARATOR);

        field.value = { from: from || null, to: to || null };
    } else if (Array.isArray(value) || field.multiple) {
        field.value = text === '' ? [] : text.split(LIST_SEPARATOR);
    } else if (typeof value === 'boolean') {
        field.value = text !== '';
    } else if (text === '') {
        field.value = 'emptyValue' in field ? field.emptyValue : '';
    } else {
        field.value = typeof value === 'number' && !('emptyValue' in field) ? Number(text) : text;
    }
}

/** What a field held when the page was read, which is what "unfiltered" means for it. */
export function firstFilterValue(field) {
    if (!firstValues.has(field)) {
        firstValues.set(field, filterValueOf(field));
    }

    return firstValues.get(field);
}
