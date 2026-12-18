// A heading row (`disabled`) is read past, never landed on.
export function nextPickable(list, from, step) {
    let index = from;

    do {
        index += step;
    } while (index >= 0 && index < list.length && list[index].disabled);

    return index < 0 || index >= list.length ? from : index;
}

export function optionIndent(option) {
    const depth = Number(option.depth ?? 0);

    return depth > 0 ? { paddingLeft: `${0.75 + depth}rem` } : null;
}
