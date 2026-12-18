import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { observeWidth, resolveMenuWidth } from '../../core/selects/menuWidth.js';

export function useMenuWidth(props, triggerEl, open) {
    const triggerWidth = ref(0);

    let stopObserving = null;

    function stop() {
        stopObserving?.();
        stopObserving = null;
    }

    watch(open, (isOpen) => {
        stop();

        if (isOpen && triggerEl.value) {
            stopObserving = observeWidth(triggerEl.value, (width) => {
                triggerWidth.value = width;
            });
        }
    });

    onBeforeUnmount(stop);

    return computed(() => resolveMenuWidth(props, triggerWidth.value));
}
