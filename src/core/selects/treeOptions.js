function wordsOf(query) {
    const needle = query.trim().toLowerCase();

    return needle ? needle.split(/\s+/) : null;
}

function matches(option, words) {
    return option.selectable && words.every((word) => option.path.toLowerCase().includes(word));
}

/**
 * Filtering keeps the tree intact: matching categories stay in place and the
 * branches above them stay visible as headings, so a hit never loses the
 * context that tells you which of two same-named categories it is.
 */
export function filterTree(options, query, settings) {
    const words = wordsOf(query);

    if (!words) {
        return options.slice(0, settings.resultLimit);
    }

    const found = options.filter((option) => matches(option, words)).slice(0, settings.resultLimit);
    const matched = new Set(found.map((option) => option.id));
    const branches = new Set();

    for (const match of found) {
        const parts = match.path.split(settings.separator).map((part) => part.trim());

        for (let i = 1; i < parts.length; i += 1) {
            branches.add(parts.slice(0, i).join(` ${settings.separator} `));
        }
    }

    return options.filter((option) => matched.has(option.id) || branches.has(option.path));
}

export function countReach(options, query) {
    const words = wordsOf(query);

    return words ? options.filter((option) => matches(option, words)).length : options.length;
}

export function selectableIndexes(list) {
    return list.reduce((indexes, option, index) => {
        if (option.selectable) {
            indexes.push(index);
        }

        return indexes;
    }, []);
}

export function stepSelectable(reachable, highlighted, direction) {
    if (!reachable.length) {
        return highlighted;
    }

    const position = reachable.indexOf(highlighted);

    if (position === -1) {
        return direction > 0
            ? (reachable.find((index) => index > highlighted) ?? reachable[0])
            : ([...reachable].reverse().find((index) => index < highlighted) ?? reachable[reachable.length - 1]);
    }

    return reachable[Math.min(Math.max(position + direction, 0), reachable.length - 1)];
}

export function pathSegments(path, separator) {
    return path.split(separator).map((part) => part.trim()).filter(Boolean);
}

export function treeIndent(option) {
    return { paddingLeft: `${0.75 + option.depth * 0.85}rem` };
}
