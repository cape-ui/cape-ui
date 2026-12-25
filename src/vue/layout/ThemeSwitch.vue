<script setup>
import { computed } from 'vue';
import OptionStrip from '../selects/OptionStrip.vue';
import { useTranslator } from '../context/translator.js';

defineProps({
    /** `system`, `light` or `dark`. `null` marks none of them, for a page rendered before the choice is known. The switch only reports the wish; applying it to the document is the application's. */
    modelValue: { type: String, default: 'system' },
    /** `md` stands beside 36px fields; `sm` sits in a dense toolbar beside small buttons. The theme decides when unset. */
    size: { type: String, default: null },
});

const emit = defineEmits([
    /** The scheme picked: `system`, `light` or `dark`. Applying it is up to you. */
    'update:modelValue',
]);

const { t } = useTranslator();

const schemes = computed(() => [
    { value: 'system', label: t('System'), icon: 'cape:outline:computer-desktop', hideLabel: true },
    { value: 'light', label: t('Light'), icon: 'cape:outline:sun', hideLabel: true },
    { value: 'dark', label: t('Dark'), icon: 'cape:outline:moon', hideLabel: true },
]);
</script>

<template>
    <OptionStrip
        class="cape-theme-switch"
        :model-value="modelValue"
        :options="schemes"
        :size="size"
        variant="segmented"
        :marker="false"
        :aria-label="t('Colour scheme')"
        @update:model-value="emit('update:modelValue', $event)"
    />
</template>
