import { onMounted, ref, watch } from 'vue';
import { FRAMEWORKS, SERVER_LANGUAGES } from './frameworks.js';

export const FLAVOURS = FRAMEWORKS.map(({ value, label }) => ({ value, label }));

export const SERVER_FLAVOURS = SERVER_LANGUAGES;

function rememberedChoice(key, entries) {
    const choice = ref(entries[0].value);

    let restored = false;

    function restore() {
        if (restored) {
            return;
        }

        restored = true;

        try {
            const stored = window.localStorage.getItem(key);

            if (entries.some((entry) => entry.value === stored)) {
                choice.value = stored;
            }
        } catch {
            // Storage can be disabled; the choice then lasts for the visit.
        }

        watch(choice, (value) => {
            try {
                window.localStorage.setItem(key, value);
            } catch {
                // As above.
            }
        });
    }

    return () => {
        onMounted(restore);

        return choice;
    };
}

/** Which way of writing a code block shows, one choice for every block of the site. */
export const useCodeFlavour = rememberedChoice('cape-docs-code', FLAVOURS);

/** The same for code that runs on the server. */
export const useServerFlavour = rememberedChoice('cape-docs-server-code', SERVER_FLAVOURS);
