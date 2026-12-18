/** A long name would push the trigger over everything beside it, so it is cut, not wrapped. */
export function shortenName(name, previewChars) {
    const limit = Math.max(4, previewChars);

    return name.length > limit ? `${name.slice(0, limit).trimEnd()}…` : name;
}

/**
 * The first few picks as one line that trails off beyond them. `settings` needs `previewLimit`
 * and `previewChars`.
 */
export function previewNames(names, settings) {
    const shown = names.slice(0, Math.max(1, settings.previewLimit)).map((name) => shortenName(name, settings.previewChars));

    return shown.join(', ') + (names.length > shown.length ? ' …' : '');
}
