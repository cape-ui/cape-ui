<script setup>
import { ref } from 'vue';
import { RemovableChip } from '@cape-ui/cape-ui/vue';

const removed = ref(0);
</script>

<template>
    <div class="flex flex-wrap items-start gap-x-8 gap-y-4">
        <Named name="remove-label">
            <RemovableChip remove-label="Remove Lisbon" @remove="removed += 1">Lisbon</RemovableChip>
        </Named>
        <Named name="disabled">
            <RemovableChip remove-label="Remove Lisbon" disabled>Lisbon</RemovableChip>
        </Named>
        <span class="self-center text-sm text-cape-neutral-500 dark:text-cape-neutral-400">Removed {{ removed }} times</span>
    </div>
</template>
