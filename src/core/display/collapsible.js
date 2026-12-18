import { createReactions } from '../state/reactions.js';
import { createStore } from '../state/store.js';

export function createCollapsible({ read, emit }) {
    const store = createStore({ opened: read().open });

    function toggle() {
        emit('update:open', !read().open);
    }

    function openChanged(open) {
        if (open) {
            store.set({ opened: true });
        }
    }

    const reactions = createReactions();

    reactions.onSetting(() => read().open, openChanged);

    return { view: () => store.get(), subscribe: store.subscribe, destroy() {}, observed: reactions.observed, sync: reactions.sync, toggle };
}
