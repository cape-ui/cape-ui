export function kebab(name) {
    return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

export function camel(name) {
    return name.replace(/-([a-z0-9])/g, (_, letter) => letter.toUpperCase());
}

function typesOf(prop) {
    const type = prop && typeof prop === 'object' && !Array.isArray(prop) ? prop.type : prop;

    return type == null || type === true ? [] : [].concat(type);
}

function fromJson(text) {
    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

/**
 * What an attribute written in HTML means for an option of the given type. `asValue` is for the
 * value an element holds: where text is allowed it stays text, so a postcode is not turned into a
 * number and an empty value not into `true`.
 */
export function valueOfAttribute(text, prop, asValue = false) {
    if (text === null) {
        return undefined;
    }

    const types = typesOf(prop);

    if (asValue && types.includes(String)) {
        return text;
    }

    if (types.includes(Boolean) && (text === '' || text === 'true' || text === 'false')) {
        return text !== 'false';
    }

    if (types.includes(Number) && text.trim() !== '' && !Number.isNaN(Number(text))) {
        return Number(text);
    }

    if ((types.includes(Array) || types.includes(Object)) && /^\s*[[{]/.test(text)) {
        return fromJson(text);
    }

    return text;
}

export function takesOnlyLists(prop) {
    const types = typesOf(prop);

    return types.includes(Array) && !types.includes(String) && !types.includes(Number);
}

/** The form entries a value stands for: one per chosen item of a list, none for nothing chosen. */
export function formValues(value) {
    if (value === null || value === undefined || value === '') {
        return [];
    }

    if (typeof value === 'boolean') {
        return value ? ['1'] : [];
    }

    if (Array.isArray(value)) {
        return value.flatMap(formValues);
    }

    if (typeof value === 'object') {
        return [JSON.stringify(value)];
    }

    return [String(value)];
}

export function emittedNames(emits) {
    return Array.isArray(emits) ? emits : Object.keys(emits ?? {});
}

export function listenerName(event) {
    return `on${event[0].toUpperCase()}${event.slice(1)}`;
}
