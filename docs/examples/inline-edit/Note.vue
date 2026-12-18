<script setup>
import { ref } from 'vue';
import { InlineEdit } from '@cape-ui/cape-ui/vue';

const note = ref(null);
const saving = ref(false);
const error = ref('');

async function save(next) {
    saving.value = true;
    error.value = '';
    await new Promise((resolve) => setTimeout(resolve, 800));

    if (next !== null && next.length > 160) {
        error.value = `The driver's device shows 160 characters, this note has ${next.length}.`;
    } else {
        note.value = next;
    }

    saving.value = false;
}
</script>

<template>
    <div class="max-w-md">
        <p class="text-sm font-medium text-cape-neutral-900 dark:text-cape-neutral-100">Order SO-7716 · Ines Kovalenko</p>
        <p class="mb-2 mt-3 text-xs uppercase tracking-wide text-cape-neutral-500 dark:text-cape-neutral-400">Note for the driver</p>
        <InlineEdit :value="note" type="textarea" empty-label="No note. Add one for the driver." label="Edit note for the driver" :saving="saving" :error="error" @save="save" @cancel="error = ''" />
    </div>
</template>
