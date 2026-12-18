<script setup>
import { computed } from 'vue';
import { highlightParts } from '../../../core/filemanager/highlight.js';

const props = defineProps({
    /** The text to show. */
    text: { type: String, required: true },
    /** The words searched for; where they occur in `text` they are marked. */
    term: { type: String, required: true },
    /** Light text and marks for a dark or coloured background, such as a selected row. */
    inverted: { type: Boolean, default: false },
});

const parts = computed(() => highlightParts(props.text, props.term));
</script>

<template>
    <span class="text-xs leading-snug" :class="inverted ? 'text-white/85' : 'text-cape-neutral-500 dark:text-cape-neutral-400'">
        <template v-for="(part, index) in parts" :key="index">
            <mark v-if="part.match" class="rounded-sm px-0.5" :class="inverted ? 'bg-white/25 text-white' : 'bg-cape-warning-100 text-cape-neutral-900 dark:bg-cape-warning-400/25 dark:text-white'">{{ part.text }}</mark>
            <template v-else>{{ part.text }}</template>
        </template>
    </span>
</template>
