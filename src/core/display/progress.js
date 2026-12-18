export function progressPercent(value, max) {
    return max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
}
