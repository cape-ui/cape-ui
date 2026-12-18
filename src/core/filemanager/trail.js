/**
 * Where the manager has been, so Back and Forward have somewhere to go. As a page of its own
 * the trail is the browser's history and every place gets an address. Embedded in another
 * page it is kept in memory and leaves address and history to the page around it.
 *
 * @param {(state: object) => void} onMove called with the state of the place moved to
 */
export function browserTrail(onMove) {
    const onPopState = (event) => onMove(event.state ?? {});

    return {
        start(state) {
            history.replaceState(state, '', window.location.href);
            window.addEventListener('popstate', onPopState);
        },
        stop: () => window.removeEventListener('popstate', onPopState),
        push: (state, url) => history.pushState(state, '', url),
        rename: (url) => history.replaceState(history.state, '', url),
        back: () => history.back(),
        forward: () => history.forward(),
    };
}

export function memoryTrail(onMove) {
    let entries = [];
    let at = 0;

    const moveTo = (index) => {
        if (index >= 0 && index < entries.length) {
            at = index;
            onMove(entries[at]);
        }
    };

    return {
        start(state) {
            entries = [state];
            at = 0;
        },
        stop: () => {},
        push(state) {
            entries = [...entries.slice(0, at + 1), state];
            at = entries.length - 1;
        },
        rename: () => {},
        back: () => moveTo(at - 1),
        forward: () => moveTo(at + 1),
    };
}
