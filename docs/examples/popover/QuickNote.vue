<script setup>
import { ref } from 'vue';
import { Button, Popover, TextArea } from '@cape-ui/cape-ui/vue';

const trigger = ref(null);
const open = ref(false);
const saving = ref(false);
const note = ref('');
const draft = ref('');

function start() {
    draft.value = note.value;
    open.value = true;
}

async function save() {
    saving.value = true;
    await new Promise((resolve) => setTimeout(resolve, 700));
    note.value = draft.value.trim();
    saving.value = false;
    open.value = false;
}
</script>

<template>
    <div class="flex items-center gap-3">
        <Button ref="trigger" variant="secondary" @click="start">{{ note ? 'Edit note' : 'Add note' }}</Button>
        <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ note || 'No note on this booking' }}</span>
    </div>

    <Popover :anchor="trigger" :open="open" :width="300" side="right" align="start" :offset="8" @close="open = false">
        <form class="flex flex-col gap-3 p-3" @submit.prevent="save">
            <TextArea v-model="draft" :rows="3" placeholder="Guest arrives late, keep the table until 21:00" />
            <div class="flex justify-end gap-2">
                <Button variant="ghost" size="sm" @click="open = false">Cancel</Button>
                <Button variant="primary" size="sm" type="submit" :loading="saving">Save note</Button>
            </div>
        </form>
    </Popover>
</template>
