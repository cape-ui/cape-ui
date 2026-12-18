<script setup>
import { useCodeFlavour } from '../codeFlavour.js';

defineProps({
    /** The frameworks the content is for. */
    frameworks: { type: Array, required: true },
    as: { type: String, default: 'div' },
});

const chosen = useCodeFlavour();
</script>

<template>
    <component :is="as" v-if="frameworks.includes(chosen)">
        <slot />
    </component>
</template>
