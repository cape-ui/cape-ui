const PLACEHOLDER = /\{([a-z_][\w-]*(?:\.[\w-]+)*)\}/gi;
const ALONE = new RegExp(`^${PLACEHOLDER.source}$`, 'i');

const ADDRESSES = new Set(['href', 'src', 'action', 'formaction', 'poster', 'data', 'xlink:href']);
const SAFE_SCHEMES = new Set(['http:', 'https:', 'mailto:', 'tel:', 'blob:']);
const PICTURES = new Set(['src', 'poster']);
const MARKUP = new Set(['srcdoc']);

/** What an entry holds under a name, `a.b` reading a nested field. */
export function valueAt(row, path) {
    return path.split('.').reduce((value, key) => value?.[key], row);
}

function asText(value) {
    if (value === null || value === undefined) {
        return '';
    }

    return typeof value === 'object' ? JSON.stringify(value) : String(value);
}

/** Text with every `{name}` replaced by what the row holds under it, `{a.b}` reading a nested field. */
export function filledText(text, row) {
    return text.replace(PLACEHOLDER, (_, path) => asText(valueAt(row, path)));
}

// A `<template>` inside a pattern may be one of its own element: a name the row does not know waits there for the entries of that element.
function filledWhereKnown(text, row) {
    return text.replace(PLACEHOLDER, (placeholder, path) => {
        const value = valueAt(row, path);

        return value === undefined ? placeholder : asText(value);
    });
}

/**
 * What an attribute reads for a row, `null` when it is to go. One that is a single placeholder
 * follows a yes or no as HTML writes it: there for `true`, gone for `false` and for nothing.
 */
export function filledAttribute(text, row) {
    const alone = text.match(ALONE);

    if (!alone) {
        return filledText(text, row);
    }

    const value = valueAt(row, alone[1]);

    if (value === false || value === null || value === undefined) {
        return null;
    }

    return value === true ? '' : asText(value);
}

/** Whether an address from the server may stand in an attribute of this name: none that runs a script. */
export function isSafeAddress(name, address, base = 'http://localhost/') {
    try {
        return SAFE_SCHEMES.has(new URL(address, base).protocol) || (PICTURES.has(name) && /^data:image\//i.test(address.trim()));
    } catch {
        return false;
    }
}

function isPlainObject(value) {
    return value !== null && typeof value === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(value));
}

/**
 * The fields a pattern reads from what a slot hands out: those of the entry in it, such as the
 * `option` of a select, and everything else under its own name. `null` where nothing but functions
 * is handed out, so there is no entry to show.
 */
export function rowFrom(scope = {}) {
    const handed = Object.entries(scope).filter(([, value]) => typeof value !== 'function');

    if (handed.length === 0) {
        return null;
    }

    return {
        ...Object.assign({}, ...handed.map(([, value]) => value).filter(isPlainObject)),
        ...('keyValue' in scope ? { value: scope.keyValue } : {}),
        ...Object.fromEntries(handed),
    };
}

function fillAttributes(node, row, nested) {
    [...node.attributes].filter((attribute) => attribute.value.includes('{')).forEach(({ name, value }) => {
        const waits = nested && filledWhereKnown(value, row) === value;
        const text = waits ? value : filledAttribute(value, row);
        const changed = text !== value;
        const refused = changed && (name.startsWith('on') || MARKUP.has(name) || (ADDRESSES.has(name) && text !== null && !isSafeAddress(name, text, document.baseURI)));

        if (text === null || refused) {
            node.removeAttribute(name);

            return;
        }

        node.setAttribute(name, text);
    });
}

function isTemplate(node) {
    return node instanceof HTMLTemplateElement;
}

function fillNode(node, row, nested = false) {
    if (node.nodeType === Node.TEXT_NODE) {
        node.textContent = nested ? filledWhereKnown(node.textContent, row) : filledText(node.textContent, row);

        return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) {
        return;
    }

    fillAttributes(node, row, nested);
    (isTemplate(node) ? node.content : node).childNodes.forEach((child) => fillNode(child, row, nested || isTemplate(node)));
}

function textsIn(node, deep) {
    if (node.nodeType === Node.TEXT_NODE) {
        return [node.textContent];
    }

    const inside = isTemplate(node) ? (deep ? [...node.content.childNodes] : []) : [...node.childNodes];

    return [...[...(node.attributes ?? [])].map(({ value }) => value), ...inside.flatMap((child) => textsIn(child, deep))];
}

const fieldsIn = new WeakMap();

/** The names of the placeholders anywhere in a pattern. */
export function fieldsOf(pattern) {
    if (!fieldsIn.has(pattern)) {
        fieldsIn.set(pattern, [...new Set(textsIn(pattern, true).flatMap((text) => [...text.matchAll(PLACEHOLDER)].map(([, path]) => path)))]);
    }

    return fieldsIn.get(pattern);
}

/** Whether a `<template>` is a pattern: it has a placeholder that does not belong to a `<template>` further inside. */
export function isPattern(template) {
    return textsIn(template.content, false).some((text) => text.search(PLACEHOLDER) !== -1);
}

/** The one element a `<template>` holds as the pattern of an entry, without scripts; `null` when there is none. */
export function patternOf(template) {
    const pattern = template?.content.firstElementChild ?? null;

    pattern?.querySelectorAll('script').forEach((script) => script.remove());

    return pattern;
}

/**
 * A copy of the pattern with the values of a row. They go in as text and as attribute values,
 * never as markup, so what a server sends cannot add elements or scripts to the page. The copy
 * stays in the document of its template, where nothing loads a picture or starts an element yet.
 */
export function entryFrom(pattern, row) {
    const entry = pattern.cloneNode(true);

    fillNode(entry, row);

    return entry;
}
