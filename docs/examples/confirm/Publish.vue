<script setup>
import { ref } from 'vue';
import { Badge, Button, ConfirmHost, provideConfirm, useConfirm } from '@cape-ui/cape-ui/vue';

provideConfirm();

const confirm = useConfirm();

const published = ref(false);
const publishing = ref(false);

async function publish() {
    if (!await confirm({ title: 'Publish the spring menu?', message: 'It replaces the winter menu on the website and on all 14 table displays.', confirmLabel: 'Publish' })) {
        return;
    }

    publishing.value = true;
    await new Promise((resolve) => setTimeout(resolve, 1000));
    publishing.value = false;
    published.value = true;
}
</script>

<template>
    <div class="flex items-center gap-3">
        <Button v-if="!published" variant="cta" :loading="publishing" @click="publish">Publish menu</Button>
        <Button v-else variant="ghost" @click="published = false">Back to draft</Button>
        <Badge :variant="published ? 'success' : 'neutral'">{{ published ? 'Live' : 'Draft' }}</Badge>
    </div>

    <ConfirmHost />
</template>
