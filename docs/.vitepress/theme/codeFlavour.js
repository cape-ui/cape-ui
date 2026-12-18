import { onMounted, ref, watch } from 'vue';
import { FRAMEWORKS } from './frameworks.js';

const STORAGE_KEY = 'cape-docs-code';

export const FLAVOURS = FRAMEWORKS.map(({ value, label }) => ({ value, label }));

const flavour = ref(FLAVOURS[0].value);

let restored = false;

function restore() {
    if (restored) {
        return;
    }

    restored = true;

    try {
        const stored = window.localStorage.getItem(STORAGE_KEY);

        if (FLAVOURS.some((entry) => entry.value === stored)) {
            flavour.value = stored;
        }
    } catch {
        // Storage can be disabled; the choice then lasts for the visit.
    }

    watch(flavour, (value) => {
        try {
            window.localStorage.setItem(STORAGE_KEY, value);
        } catch {
            // As above.
        }
    });
}

/** Which way of writing a code block shows, one choice for every block of the site. */
export function useCodeFlavour() {
    onMounted(restore);

    return flavour;
}
