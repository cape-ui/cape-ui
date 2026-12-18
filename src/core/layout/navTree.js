import { createReactions } from '../state/reactions.js';
import { createStore } from '../state/store.js';

export function holdsCurrent(group, current) {
    return group.items.some((item) => item.href === current);
}

export function createNavTree({ read }) {
    const store = createStore({ opened: new Set(read().groups.filter((group) => holdsCurrent(group, read().current)).map((group) => group.label)) });

    function view() {
        const { opened } = store.get();
        const { collapsible } = read();

        return { isOpen: (group) => !collapsible || opened.has(group.label) };
    }

    function toggle(group) {
        const opened = new Set(store.get().opened);

        opened.has(group.label) ? opened.delete(group.label) : opened.add(group.label);
        store.set({ opened });
    }

    function currentChanged() {
        const group = read().groups.find((candidate) => holdsCurrent(candidate, read().current));

        if (group && !store.get().opened.has(group.label)) {
            store.set({ opened: new Set(store.get().opened).add(group.label) });
        }
    }

    const reactions = createReactions();

    reactions.onSetting(() => read().current, currentChanged);

    return { view, subscribe: store.subscribe, destroy() {}, observed: reactions.observed, sync: reactions.sync, toggle };
}
