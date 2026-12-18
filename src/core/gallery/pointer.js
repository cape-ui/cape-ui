export const MIN_DRAG = 8;

export function distance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
}

export function midpoint(a, b) {
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function dominantAxis(dx, dy) {
    return Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
}

export function speed(travelled, elapsed) {
    return travelled / Math.max(1, elapsed);
}
