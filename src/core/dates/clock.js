export const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

const CLOCK_MOVES = { ArrowUp: -1, ArrowDown: 1 };

export function twoDigits(number) {
    return String(number).padStart(2, '0');
}

export function clockMove(key) {
    return CLOCK_MOVES[key];
}

export function steppedOption(options, current, move) {
    const index = Math.max(0, options.indexOf(current));

    return options[Math.min(options.length - 1, Math.max(0, index + move))];
}

export function centreSelected(list) {
    const active = list?.querySelector('[aria-selected="true"]');

    if (active) {
        list.scrollTop = active.offsetTop - list.clientHeight / 2 + active.offsetHeight / 2;
    }
}
