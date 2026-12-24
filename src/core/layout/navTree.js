import { createReactions } from '../state/reactions.js';
import { createStore } from '../state/store.js';

export function holdsCurrent(group, current) {
    return group.items.some((item) => item.href === current);
}

/** What a group is remembered by: its `key`, or its label while it has none. */
export function groupKey(group) {
    return group.key ?? group.label;
}

/**
 * The groups of a navigation and which of them are folded. `read` returns `groups`, `current`,
 * `collapsible` and `closed`. With a list in `closed` the host holds the state: a click asks for the
 * next list through `update:closed` and changes nothing by itself. Without one the tree keeps the
 * state and starts with the group of the current item open. A group without a label never folds.
 *
 * @param {{read: () => object, emit?: (name: string, value: string[]) => void}} host
 */
export function createNavTree({ read, emit = () => {} }) {
    const store = createStore({ opened: new Set(read().groups.filter((group) => holdsCurrent(group, read().current)).map(groupKey)) });

    function folds(group) {
        return Boolean(read().collapsible && group.label);
    }

    function isOpen(group) {
        const { closed } = read();

        return !folds(group) || (closed ? !closed.includes(groupKey(group)) : store.get().opened.has(groupKey(group)));
    }

    function currentIndex(group) {
        return group.items.findIndex((item) => item.href === read().current);
    }

    function view() {
        const hasGroupIcons = read().groups.some((group) => group.label && group.icon);

        return {
            isOpen,
            folds,
            hasGroupIcons,
            hasIcons: (group) => group.items.some((item) => item.icon),
            leadsToCurrent: (group, index) => index < currentIndex(group),
        };
    }

    function setOpen(group, open) {
        const key = groupKey(group);
        const { closed, groups } = read();

        if (closed) {
            emit('update:closed', open ? closed.filter((entry) => entry !== key) : [...closed, key]);

            return;
        }

        const opened = new Set(store.get().opened);

        open ? opened.add(key) : opened.delete(key);
        store.set({ opened });

        if (read().collapsible) {
            emit('update:closed', groups.filter((candidate) => candidate.label && !opened.has(groupKey(candidate))).map(groupKey));
        }
    }

    function toggle(group) {
        if (folds(group)) {
            setOpen(group, !isOpen(group));
        }
    }

    function currentChanged() {
        const group = read().groups.find((candidate) => holdsCurrent(candidate, read().current));

        if (!group) {
            return;
        }

        if (read().closed ? !isOpen(group) : !store.get().opened.has(groupKey(group))) {
            setOpen(group, true);
        }
    }

    const reactions = createReactions();

    reactions.onSetting(() => read().current, currentChanged);

    return { view, subscribe: store.subscribe, destroy() {}, observed: reactions.observed, sync: reactions.sync, toggle };
}
