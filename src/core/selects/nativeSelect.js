// A native select reports only strings, so the option carries the value back; raw stands in for a slotted list.
export function pickedValue(options, raw) {
    const option = options.find((candidate) => String(candidate.value) === raw);

    return option ? option.value : raw;
}

/**
 * The list every select takes, as the groups of a native one: a `disabled` entry followed by deeper
 * ones is the heading of those and comes back with them in `options`, every other entry stays an option.
 */
export function nativeGroups(options) {
    const groups = [];
    let heading = null;

    options.forEach((option, at) => {
        const depth = option.depth ?? 0;

        if (heading && depth > heading.depth) {
            heading.options.push(option);

            return;
        }

        heading = option.disabled && (options[at + 1]?.depth ?? 0) > depth ? { ...option, depth, options: [] } : null;
        groups.push(heading ?? option);
    });

    return groups;
}
