<script setup>
import { ref } from 'vue';
import { Badge, Button, FormField, FormModal, TextField } from '@cape-ui/cape-ui/vue';

const project = 'Lighthouse relaunch';
const archived = ref(false);
const open = ref(false);
const busy = ref(false);
const typed = ref('');

function start() {
    typed.value = '';
    open.value = true;
}

async function archive() {
    busy.value = true;
    await new Promise((resolve) => setTimeout(resolve, 900));
    archived.value = true;
    busy.value = false;
    open.value = false;
}
</script>

<template>
    <div class="flex items-center gap-3">
        <span class="text-sm font-medium text-cape-neutral-900 dark:text-cape-neutral-100">{{ project }}</span>
        <Badge :variant="archived ? 'neutral' : 'success'">{{ archived ? 'Archived' : 'Active' }}</Badge>
        <Button v-if="!archived" variant="outlined" size="sm" @click="start">Archive project</Button>
        <Button v-else variant="ghost" size="sm" @click="archived = false">Restore</Button>
    </div>

    <FormModal
        :open="open"
        title="Archive project"
        size="sm"
        submit-label="Archive"
        submit-variant="danger"
        cancel-label="Keep active"
        :submit-disabled="typed !== project"
        :busy="busy"
        @cancel="open = false"
        @submit="archive"
    >
        <p class="text-sm text-cape-neutral-700 dark:text-cape-neutral-300">All 38 open tasks are closed and the six members lose write access.</p>
        <FormField :label="`Type &quot;${project}&quot; to confirm`">
            <TextField v-model="typed" :placeholder="project" />
        </FormField>
    </FormModal>
</template>
