import { getCurrentInstance, getCurrentScope, onMounted, onScopeDispose, ref } from 'vue';
import { createAutoMobileMode } from '../../../core/datagrid/mobileMode.js';

export function useAutoMobileMode(options = {}) {
    if (!options.state || !options.key) {
        return { markChosen() {}, isNarrow: ref(false) };
    }

    const mobileMode = createAutoMobileMode(options);

    mobileMode.prepare();

    const isNarrow = ref(mobileMode.store.get().isNarrow);

    mobileMode.subscribe((stored) => {
        isNarrow.value = stored.isNarrow;
    });

    if (getCurrentInstance()) {
        onMounted(mobileMode.mount);
    } else {
        mobileMode.mount();
    }

    if (getCurrentScope()) {
        onScopeDispose(mobileMode.destroy);
    }

    return { markChosen: mobileMode.markChosen, isNarrow, trackWideChoice: mobileMode.trackWideChoice };
}
