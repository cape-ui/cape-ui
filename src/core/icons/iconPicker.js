import { createReactions } from '../state/reactions.js';
import { createStore, deferred } from '../state/store.js';

function dashed(text) {
    return text.trim().toLowerCase().replace(/\s+/g, '-');
}

export function filterIcons(icons, query) {
    const needle = dashed(query);

    return needle ? icons.filter((icon) => dashed(icon.label).includes(needle)) : icons;
}

/** Icons given by name alone as entries: `cape:solid:x-mark` is labelled `x mark`. */
export function iconEntries(icons) {
    return (icons ?? []).map((icon) => (typeof icon === 'string' ? { value: icon, label: icon.split(':').at(-1).replaceAll('-', ' ') } : icon));
}

function owns(set, value) {
    return set.owns ? set.owns(value) : iconEntries(set.icons).some((icon) => icon.value === value);
}

export function setOwning(sets, value) {
    return sets.find((set) => owns(set, value)) ?? sets[0];
}

function learn(known, loaded) {
    return new Map([...known, ...loaded.map((icon) => [icon.value, icon])]);
}

/**
 * The behaviour of an icon picker. A set holds its `icons` or loads them on demand with `load`; an
 * icon without a `component` is drawn by its name. `read` returns `modelValue`, `sets`
 * and `disabled`; `elements.grid` is the scrolling grid of icons once it is drawn.
 */
export function createIconPicker({ read, emit, elements = {}, afterRender = deferred }) {
    const store = createStore({ open: false, query: '', activeSet: read().sets[0]?.value ?? '', icons: [], loading: false, known: new Map(), sought: null });

    function setNamed(name) {
        return read().sets.find((set) => set.value === name);
    }

    function chosen() {
        const { modelValue, sets } = read();

        return store.get().known.get(modelValue) ?? sets.flatMap((set) => iconEntries(set.icons)).find((icon) => icon.value === modelValue) ?? null;
    }

    // Nothing while the set of the icon is still on its way, so its stored name does not flash up before the label.
    function chosenLabel() {
        const { modelValue, sets } = read();
        const awaited = modelValue && store.get().sought !== modelValue && setOwning(sets, modelValue)?.load;

        return chosen()?.label ?? (awaited ? '' : modelValue);
    }

    function view() {
        const state = store.get();
        const { icons } = setNamed(state.activeSet) ?? {};

        return {
            open: state.open,
            query: state.query,
            activeSet: state.activeSet,
            loading: state.loading,
            visible: filterIcons(icons ? iconEntries(icons) : state.icons, state.query),
            selected: chosen(),
            selectedLabel: chosenLabel(),
            setOptions: read().sets.map((set) => ({ value: set.value, label: set.label })),
        };
    }

    function revealChosen() {
        const grid = elements.grid?.();
        const option = grid?.querySelector('[data-state="selected"]');

        if (grid && option) {
            grid.scrollTop = option.offsetTop - (grid.clientHeight - option.offsetHeight) / 2;
        }
    }

    async function loadSet(name) {
        const set = setNamed(name);

        if (!set) {
            return;
        }

        if (set.icons) {
            store.set({ loading: false });
            afterRender(revealChosen);

            return;
        }

        store.set({ loading: true });

        const loaded = iconEntries(await set.load());

        if (store.get().activeSet !== name) {
            return;
        }

        store.set({ icons: loaded, known: learn(store.get().known, loaded), loading: false });
        afterRender(revealChosen);
    }

    async function learnChosen() {
        const { modelValue, sets } = read();

        if (!modelValue || chosen()) {
            return;
        }

        try {
            const loaded = await setOwning(sets, modelValue)?.load?.();

            store.set({ known: learn(store.get().known, iconEntries(loaded)) });
        } finally {
            store.set({ sought: modelValue });
        }
    }

    function change(patch) {
        const before = store.get();

        store.set(patch);

        const after = store.get();

        if (after.open && (after.open !== before.open || after.activeSet !== before.activeSet)) {
            loadSet(after.activeSet);
        }
    }

    function openPicker() {
        if (read().disabled) {
            return;
        }

        change({ activeSet: setOwning(read().sets, read().modelValue)?.value ?? '', query: '', open: true });
    }

    function close() {
        change({ open: false });
    }

    function pick(value) {
        emit('update:modelValue', value);
        close();
    }

    function clear() {
        emit('update:modelValue', '');
    }

    function setQuery(query) {
        store.set({ query });
    }

    function setActiveSet(activeSet) {
        change({ activeSet });
    }

    const reactions = createReactions();

    reactions.onSetting(() => read().modelValue, learnChosen);

    return { view, subscribe: store.subscribe, mount: learnChosen, destroy() {}, observed: reactions.observed, sync: reactions.sync, openPicker, close, pick, clear, setQuery, setActiveSet };
}
