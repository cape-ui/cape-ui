export function tintOf(section, color) {
    if (!color) {
        return null;
    }

    return section?.colors?.[color] ?? color;
}

export function tintStyle(value) {
    return value ? { '--cape-color': value } : null;
}
