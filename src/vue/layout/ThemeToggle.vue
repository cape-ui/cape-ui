<script setup>
import Icon from '../icons/Icon.vue';
import IconButton from '../actions/IconButton.vue';
import { useTranslator } from '../context/translator.js';

defineProps({
    /** `true` while the dark scheme is on. The button only reports the wish; applying it to the document is the application's. */
    modelValue: { type: Boolean, default: false },
});

const emit = defineEmits([
    /** Whether the dark scheme is wished for, flipped by a click. Applying it is up to you. */
    'update:modelValue',
]);

const { t } = useTranslator();
</script>

<template>
    <IconButton
        class="cape-theme-toggle"
        size="lg"
        :label="modelValue ? t('Switch to light mode') : t('Switch to dark mode')"
        :data-state="modelValue ? 'dark' : 'light'"
        @click="emit('update:modelValue', !modelValue)"
    >
        <Icon name="cape:outline:sun" v-if="modelValue" />
        <Icon name="cape:outline:moon" v-else />
    </IconButton>
</template>
