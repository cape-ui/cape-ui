import { h } from 'vue';
import { PatternEntry } from './PatternEntry.js';
import { filledText, isPattern, rowFrom } from './pattern.js';

function actionsFrom(scope = {}) {
    return Object.fromEntries(Object.entries(scope).filter(([, value]) => typeof value === 'function'));
}

// As Vue reads a template: runs of whitespace are one space, and a line break between two elements is none.
function partsOf(template) {
    template.content.querySelectorAll('script').forEach((script) => script.remove());

    const nodes = [...template.content.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE || node.nodeType === Node.ELEMENT_NODE);
    const parts = nodes
        .filter((node) => node.nodeType === Node.ELEMENT_NODE || node.textContent.trim() !== '' || !node.textContent.includes('\n'))
        .map((node) => (node.nodeType === Node.ELEMENT_NODE ? node : node.textContent.replace(/\s+/g, ' ')));

    return parts.map((part, at) => {
        if (typeof part !== 'string') {
            return part;
        }

        const started = at === 0 ? part.trimStart() : part;

        return at === parts.length - 1 ? started.trimEnd() : started;
    }).filter((part) => part !== '');
}

/** Takes every `<template>` with a placeholder out of the element: the pattern of a place that differs from entry to entry. */
export function takePatterns(element) {
    const patterns = {};

    [...element.children].filter((child) => child instanceof HTMLTemplateElement && isPattern(child)).forEach((template) => {
        const name = template.getAttribute('slot') || 'default';

        template.remove();
        patterns[name] = [...(patterns[name] ?? []), ...partsOf(template)];
    });

    return patterns;
}

/** The slots of a component drawn after patterns, each behind what else the page wrote for the same place. */
export function patternSlots(patterns, written = {}) {
    return Object.fromEntries(Object.entries(patterns).map(([name, parts]) => [name, (scope) => {
        const row = rowFrom(scope);
        const actions = actionsFrom(scope);

        return [
            written[name]?.(scope),
            ...parts.map((part) => (typeof part === 'string' ? (row ? filledText(part, row) : part) : h(PatternEntry, { pattern: part, row, actions }))),
        ];
    }]));
}
