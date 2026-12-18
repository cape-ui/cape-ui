// The last line stops short, as the last line of a paragraph does.
export function skeletonLineWidths(lines) {
    return Array.from({ length: Math.max(1, lines) }, (_, index) => (index === lines - 1 && lines > 1 ? '60%' : '100%'));
}
