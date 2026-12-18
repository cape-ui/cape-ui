export function nextSort(current, field) {
    if (current.sort === field) {
        return { sort: field, dir: current.dir === 'asc' ? 'desc' : 'asc' };
    }

    return { sort: field, dir: 'desc' };
}
