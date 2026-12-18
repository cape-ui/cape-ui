<script setup>
import { nextTick, ref } from 'vue';
import { Button, EditButton, TextField } from '@cape-ui/cape-ui/vue';

const name = ref('Harbour café refit');
const draft = ref('');
const editing = ref(false);
const field = ref(null);

async function start() {
    draft.value = name.value;
    editing.value = true;
    await nextTick();
    field.value?.select();
}

function save() {
    name.value = draft.value.trim() || name.value;
    editing.value = false;
}
</script>

<template>
    <form v-if="editing" class="flex items-center gap-2" @submit.prevent="save">
        <TextField ref="field" v-model="draft" class="w-64" aria-label="Project name" @keydown.esc="editing = false" />
        <Button type="submit" variant="primary">Save</Button>
        <Button variant="ghost" @click="editing = false">Cancel</Button>
    </form>
    <div v-else class="group/edit flex h-9 items-center gap-1.5">
        <h3 class="text-base font-semibold text-cape-neutral-900 dark:text-white">{{ name }}</h3>
        <EditButton label="Rename project" size="md" @click="start" />
    </div>
</template>
