<script setup>
import { computed } from 'vue';
import { useCodeFlavour } from '../codeFlavour.js';

const props = defineProps({
    /** What the chosen framework calls it: `{ name, hint }` per framework. */
    names: { type: Object, required: true },
});

const chosen = useCodeFlavour();
const shown = computed(() => props.names[chosen.value]);
</script>

<template>
    <code>{{ shown.name }}</code><span v-if="shown.hint" class="doc-api__hint">{{ shown.hint }}</span>
</template>
