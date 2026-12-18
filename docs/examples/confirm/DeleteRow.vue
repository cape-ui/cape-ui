<script setup>
import { ref } from 'vue';
import { Button, ConfirmHost, provideConfirm, useConfirm } from '@cape-ui/cape-ui/vue';

provideConfirm();

const confirm = useConfirm();

const initial = ['Weekly digest', 'Low stock alert', 'New customer welcome'];
const automations = ref([...initial]);

async function remove(name) {
    const yes = await confirm({
        title: `Delete "${name}"?`,
        message: 'The automation stops at once and its run history is removed. This cannot be undone.',
        confirmLabel: 'Delete automation',
        cancelLabel: 'Keep it',
        variant: 'danger',
    });

    if (yes) {
        automations.value = automations.value.filter((entry) => entry !== name);
    }
}
</script>

<template>
    <div class="w-full max-w-sm divide-y divide-cape-neutral-200 dark:divide-white/10">
        <div v-for="name in automations" :key="name" class="flex items-center justify-between gap-3 py-1.5">
            <span class="text-sm text-cape-neutral-900 dark:text-cape-neutral-100">{{ name }}</span>
            <Button variant="ghost" size="sm" @click="remove(name)">Delete</Button>
        </div>
        <div v-if="!automations.length" class="flex items-center justify-between gap-3 py-1.5 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">
            No automations left
            <Button variant="outlined" size="sm" @click="automations = [...initial]">Restore</Button>
        </div>
    </div>

    <ConfirmHost />
</template>
