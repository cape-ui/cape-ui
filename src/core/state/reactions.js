import { deferred } from './store.js';

const ROUND_LIMIT = 100;
const NEVER_SEEN = Symbol('never seen');

function isContainer(value) {
    return value !== null && typeof value === 'object' && (Array.isArray(value) || Object.getPrototypeOf(value) === Object.prototype);
}

/** A value with everything it holds, level by level: the keys and what stands behind them. */
export function everythingIn(value, visited = new Set()) {
    if (!isContainer(value) || visited.has(value)) {
        return [value];
    }

    visited.add(value);

    return [value, Object.keys(value).length, ...Object.keys(value).flatMap((key) => [key, ...everythingIn(value[key], visited)])];
}

function same(values, seen) {
    return values.length === seen.length && values.every((value, at) => Object.is(value, seen[at]));
}

function known(value) {
    return value === NEVER_SEEN ? undefined : value;
}

/** Marks one source in a list given to `on` as a setting of the host, so `observed()` returns it. */
export function setting(source) {
    return { read: source, setting: true };
}

function sourcesOf(source) {
    return (Array.isArray(source) ? source : [source]).map((entry) => (typeof entry === 'function' ? { read: entry, setting: false } : entry));
}

/**
 * Effects that follow values. `on(source, effect)` follows a value of the controller's own,
 * `onSetting(source, effect, options)` one of the host's settings; `source` is a function, or a
 * list of functions to follow several values at once. `effect(value, before)` runs once a
 * source returns something else than last time. `immediate` runs the effect on the first
 * `sync()` too; `deep` also follows everything the value holds.
 *
 * `observed()` returns the followed settings as a flat list and `sync()` runs what is due: these
 * two are what a controller hands its host. `schedule()` does the same after the current task.
 *
 * @returns {{on: (source: Function|Array<Function|object>, effect: (value: unknown, before: unknown) => void) => void, onSetting: (source: Function|Function[], effect: (value: unknown, before: unknown) => void, options?: {immediate?: boolean, deep?: boolean}) => void, observed: () => unknown[], sync: () => void, schedule: () => void, stop: () => void}}
 */
export function createReactions() {
    const reactions = [];
    let queued = false;
    let running = false;
    let stopped = false;

    function follow(source, effect, { immediate = false, deep = false } = {}, ofHost = false) {
        const sources = sourcesOf(source).map((entry) => (ofHost ? setting(entry.read) : entry));
        const reaction = { sources, several: Array.isArray(source), effect, deep, values: sources.map(() => NEVER_SEEN), seen: [NEVER_SEEN] };

        if (!immediate) {
            reaction.values = valuesOf(reaction);
            reaction.seen = compared(reaction, reaction.values);
        }

        reactions.push(reaction);
    }

    function valuesOf(reaction) {
        return reaction.sources.map((source) => source.read());
    }

    function compared(reaction, values) {
        return reaction.deep ? values.flatMap((value) => everythingIn(value)) : values;
    }

    function on(source, effect) {
        follow(source, effect);
    }

    function onSetting(source, effect, options = {}) {
        follow(source, effect, options, true);
    }

    function observedBy(reaction) {
        return compared(reaction, reaction.sources.filter((source) => source.setting).map((source) => source.read()));
    }

    function observed() {
        return reactions.flatMap(observedBy);
    }

    function due() {
        return reactions.find((reaction) => !same(compared(reaction, valuesOf(reaction)), reaction.seen));
    }

    function run(reaction) {
        const before = reaction.values.map(known);

        reaction.values = valuesOf(reaction);
        reaction.seen = compared(reaction, reaction.values);

        if (reaction.several) {
            reaction.effect(reaction.values, before);
        } else {
            reaction.effect(reaction.values[0], before[0]);
        }
    }

    // An effect may change what another one follows, so the round goes on until nothing is left, as long as it ends.
    function sync() {
        if (stopped || running) {
            return;
        }

        running = true;

        try {
            for (let round = 0; round < ROUND_LIMIT; round++) {
                const reaction = due();

                if (!reaction) {
                    return;
                }

                run(reaction);
            }
        } finally {
            running = false;
        }
    }

    function schedule() {
        if (queued || stopped) {
            return;
        }

        queued = true;
        deferred(() => {
            queued = false;
            sync();
        });
    }

    function stop() {
        stopped = true;
    }

    return { on, onSetting, observed, sync, schedule, stop };
}
