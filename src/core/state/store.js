export function createStore(initial) {
    let state = initial;
    const listeners = new Set();

    function set(patch) {
        const changed = Object.keys(patch).some((key) => !Object.is(state[key], patch[key]));

        if (!changed) {
            return;
        }

        state = { ...state, ...patch };
        listeners.forEach((listener) => listener(state));
    }

    function subscribe(listener) {
        listeners.add(listener);

        return () => listeners.delete(listener);
    }

    return { get: () => state, set, subscribe };
}

export function deferred(callback) {
    Promise.resolve().then(callback);
}
