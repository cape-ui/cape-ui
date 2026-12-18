<script setup>
import { ref } from 'vue';
import { Badge, Button, ToastHost, provideToasts, useToast } from '@cape-ui/cape-ui/vue';

provideToasts();

const toast = useToast();

const file = 'Site survey Elmfield Road.zip';
const state = ref('idle');
let attempts = 0;
let failure = null;

async function upload() {
    toast.dismiss(failure);
    state.value = 'uploading';
    await new Promise((resolve) => setTimeout(resolve, 1200));
    attempts++;

    if (attempts === 1) {
        state.value = 'failed';
        failure = toast.danger(`${file} stopped at 64 %. The connection was lost.`, 'Upload failed');
        return;
    }

    state.value = 'done';
    toast.success(`${file} is in the project folder.`, 'Upload complete');
}

function reset() {
    attempts = 0;
    state.value = 'idle';
}
</script>

<template>
    <div class="flex flex-wrap items-center gap-3">
        <span class="text-sm text-cape-neutral-900 dark:text-cape-neutral-100">{{ file }}</span>
        <Badge v-if="state === 'failed'" variant="danger">Failed</Badge>
        <Badge v-else-if="state === 'done'" variant="success">Uploaded</Badge>
        <Button v-if="state === 'done'" variant="ghost" size="sm" @click="reset">Start over</Button>
        <Button v-else :variant="state === 'failed' ? 'primary' : 'secondary'" size="sm" :loading="state === 'uploading'" @click="upload">
            {{ state === 'failed' ? 'Try again' : 'Upload' }}
        </Button>
    </div>

    <ToastHost />
</template>
