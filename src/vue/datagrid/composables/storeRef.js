import { getCurrentScope, onScopeDispose, ref, toRaw, watch } from 'vue';

export function storeRef(store, key, write = (value) => store.set({ [key]: value })) {
    const mirror = ref(store.get()[key]);

    // Synchronous, because a value assigned to the ref must be in the store before the caller's next line reads it.
    const stopWatching = watch(mirror, (value) => write(toRaw(value)), { flush: 'sync' });
    const stopListening = store.subscribe((state) => {
        mirror.value = state[key];
    });

    if (getCurrentScope()) {
        onScopeDispose(() => {
            stopWatching();
            stopListening();
        });
    }

    return mirror;
}
