import { patternOf } from './pattern/pattern.js';
import { takesOnlyLists } from './values.js';

// Every `data-*` is one more field of the entry, for a pattern to show.
function detailsOf(option) {
    const { depth, disabled, ...details } = option.dataset;

    return details;
}

function optionOf(option, depth, locked = false) {
    return { ...detailsOf(option), value: option.value, label: option.textContent.trim(), ...(depth ? { depth } : {}), ...(option.disabled || locked ? { disabled: true } : {}) };
}

function entriesOf(node, at) {
    if (node.localName === 'option') {
        return [optionOf(node, 0)];
    }

    return [{ value: `group-${at}`, label: node.label, disabled: true }, ...[...node.children].map((option) => optionOf(option, 1, node.disabled))];
}

/** `<option>` and `<optgroup>` written between the tags become the options, a `selected` one the value. */
export function optionsWritten(element, declared = {}) {
    const written = [...element.children].filter((child) => child.localName === 'option' || child.localName === 'optgroup');

    if (written.length === 0) {
        return {};
    }

    const chosen = written.flatMap((node) => (node.localName === 'option' ? [node] : [...node.children])).filter((option) => option.hasAttribute('selected')).map((option) => option.value);
    const options = written.flatMap(entriesOf);

    written.forEach((node) => node.remove());

    if (chosen.length === 0) {
        return { options };
    }

    return { options, modelValue: element.hasAttribute('multiple') || takesOnlyLists(declared.modelValue) ? chosen : chosen[0] };
}

/** A `<table>` written between the tags hands over its rows, since rows cannot stand outside a table in HTML. */
export function tableUnwrapped(element) {
    const table = element.querySelector(':scope > table');

    table?.replaceWith(...table.childNodes);

    return {};
}

const PATTERN_SLOTS = ['cards', 'list'];
const FILTER_SLOTS = ['toolbar', 'filters'];

function columnsWritten(table) {
    return [...table.querySelectorAll('thead th')].map((heading, at) => ({
        key: heading.getAttribute('name') ?? heading.getAttribute('sort') ?? `column-${at}`,
        label: heading.textContent.trim(),
        sort: heading.getAttribute('sort') ?? '',
        numeric: heading.hasAttribute('numeric'),
        locked: heading.hasAttribute('locked'),
        default: !heading.hasAttribute('optional'),
    }));
}

function patternsWritten(element, table) {
    const templates = PATTERN_SLOTS.map((slot) => [slot, element.querySelector(`:scope > template[slot="${slot}"]`)]);
    const patterns = { table: patternOf(table?.querySelector('tbody > template')), ...Object.fromEntries(templates.map(([slot, template]) => [slot, patternOf(template)])) };

    templates.forEach(([, template]) => template?.remove());

    return Object.fromEntries(Object.entries(patterns).filter(([, pattern]) => pattern));
}

/**
 * A `<table>` written between the tags is read as columns and rows of text. Where its body holds a
 * `<template>` instead, that is the pattern of the rows a server sends, and every named field in the
 * toolbar or the filter panel filters them.
 */
export function tableRead(element) {
    const table = element.querySelector(':scope > table');
    const patterns = patternsWritten(element, table);
    const columns = table ? columnsWritten(table) : [];
    const rows = table ? [...table.querySelectorAll('tbody > tr')].map((row, id) => ({ id, cells: [...row.cells].map((cell) => cell.textContent.trim()) })) : [];

    table?.remove();

    if (Object.keys(patterns).length === 0) {
        return table ? { columns, rows } : {};
    }

    return { columns, patterns, fields: FILTER_SLOTS.flatMap((slot) => [...element.querySelectorAll(`:scope > [slot="${slot}"][name], :scope > [slot="${slot}"] [name]`)]) };
}

/** Text alone between the tags of an element with a `label` becomes the label, as components expect a plain one there. */
export function labelWritten(element) {
    const plain = [...element.childNodes].every((node) => node.nodeType === Node.TEXT_NODE);
    const label = element.textContent.trim();

    if (!plain || !label || element.hasAttribute('label')) {
        return {};
    }

    element.textContent = '';

    return { label };
}
