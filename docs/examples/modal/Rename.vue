<script setup>
import { ref } from 'vue';
import { Button, FormField, Modal, TextField } from '@cape-ui/cape-ui/vue';

const name = ref('Autumn campaign 2026');
const draft = ref('');
const open = ref(false);
const saving = ref(false);

function start() {
    draft.value = name.value;
    open.value = true;
}

async function save() {
    if (!draft.value.trim()) {
        return;
    }

    saving.value = true;
    await new Promise((resolve) => setTimeout(resolve, 900));
    name.value = draft.value.trim();
    saving.value = false;
    open.value = false;
}
</script>

<template>
    <div class="flex items-center gap-3">
        <span class="text-sm font-medium text-cape-neutral-900 dark:text-cape-neutral-100">{{ name }}</span>
        <Button variant="outlined" size="sm" @click="start">Rename</Button>
    </div>

    <Modal :open="open" title="Rename folder" size="sm" :closable="!saving" @close="open = false">
        <form @submit.prevent="save">
            <FormField label="Folder name" :error="draft.trim() ? '' : 'A folder needs a name.'">
                <TextField v-model="draft" :invalid="!draft.trim()" :disabled="saving" />
            </FormField>
        </form>

        <template #footer>
            <Button variant="secondary" size="sm" :disabled="saving" @click="open = false">Cancel</Button>
            <Button variant="cta" size="sm" :loading="saving" :disabled="!draft.trim()" @click="save">Save name</Button>
        </template>
    </Modal>
</template>
