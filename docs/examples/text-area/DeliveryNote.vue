<script setup>
import { computed, ref } from 'vue';
import { Button, FormField, TextArea } from '@cape-ui/cape-ui/vue';

const LIMIT = 160;

const note = ref('Please leave the crate in the bike shed, the code is on the order.');
const saving = ref(false);
const saved = ref('');

const error = computed(() => (note.value.length > LIMIT ? `The courier's label fits ${LIMIT} characters.` : ''));

async function save() {
    saving.value = true;
    await new Promise((resolve) => setTimeout(resolve, 900));
    saving.value = false;
    saved.value = note.value ? 'Note added to order 48-2217' : 'Note removed from order 48-2217';
}
</script>

<template>
    <div class="max-w-md">
        <FormField label="Note for the courier" :hint="`${note.length} / ${LIMIT}`" :error="error">
            <TextArea v-model="note" :rows="3" placeholder="Where should the parcel go if nobody is home?" />
        </FormField>
        <div class="mt-3 flex items-center gap-3">
            <Button variant="primary" :loading="saving" :disabled="Boolean(error)" @click="save">Save note</Button>
            <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ saved }}</span>
        </div>
    </div>
</template>
