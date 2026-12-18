<script setup>
import Icon from '../icons/Icon.vue';
import { ref } from 'vue';
import { useTranslator } from '../context/translator.js';
import TextField from '../forms/TextField.vue';

defineProps({
    /** The search term in the field. */
    modelValue: { type: String, default: '' },
    /** Grey text shown while the field is empty. */
    placeholder: { type: String, default: '' },
    /** The accessible name of the button that empties the field. "Clear search" when unset. */
    clearLabel: { type: String, default: '' },
    /** `sm`, `md` or `lg`, the heights of every field. The theme decides when unset. */
    size: { type: String, default: null },
});

const emit = defineEmits([
    /** The typed search term. */
    'update:modelValue',
    /** The clear button was clicked. The field is not emptied by it; the caller decides what clearing means. */
    'clear',
]);

const { t } = useTranslator();

const inputEl = ref(null);

function focus() {
    inputEl.value?.focus();
}

/**
 * Enter leaves the term selected, so the next scan overwrites it. A barcode scanner types the
 * code and sends Enter; without this the second code would append to the first.
 */
function selectAll() {
    inputEl.value?.select();
}

defineExpose({ focus, selectAll });
</script>

<template>
    <!-- A width of its own rather than "whatever is left": in a bar that is only as wide as
         its content, "whatever is left" is the width of the placeholder text. -->
    <TextField
        ref="inputEl"
        class="cape-search-input w-80 min-w-[12rem] max-w-full flex-1 sm:max-w-[20rem] [&_input::-webkit-search-cancel-button]:hidden"
        type="search"
        icon="cape:solid:search"
        :size="size"
        :model-value="modelValue"
        :placeholder="placeholder"
        @update:model-value="emit('update:modelValue', $event)"
        @keydown.enter.prevent="selectAll()"
    >
        <template v-if="modelValue" #trailing>
            <button
                type="button"
                @click="emit('clear')"
                :aria-label="clearLabel || t('Clear search')"
                class="-mr-1 flex h-6 w-6 items-center justify-center rounded-full text-cape-neutral-400 transition-colors hover:bg-cape-neutral-100 hover:text-cape-neutral-600 dark:hover:bg-white/10 dark:hover:text-cape-neutral-200"
            >
                <Icon name="cape:solid:x-mark" class="h-3.5 w-3.5" />
            </button>
        </template>
    </TextField>
</template>
