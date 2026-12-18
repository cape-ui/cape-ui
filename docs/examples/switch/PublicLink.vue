<script setup>
import { ref } from 'vue';
import { Switch } from '@cape-ui/cape-ui/vue';

const options = ref([
    { key: 'link', title: 'Public link', on: false, busy: false, error: '', refuse: 'Your plan allows no public links.' },
    { key: 'comments', title: 'Allow comments', on: true, busy: false, error: '', refuse: '' },
]);

async function change(option, value) {
    const before = option.on;
    option.on = value;
    option.busy = true;
    option.error = '';
    await new Promise((resolve) => setTimeout(resolve, 800));
    option.busy = false;

    if (option.refuse) {
        option.on = before;
        option.error = option.refuse;
    }
}
</script>

<template>
    <div class="max-w-md space-y-3">
        <div v-for="option in options" :key="option.key" class="flex items-center gap-4">
            <Switch :model-value="option.on" :disabled="option.busy" :aria-label="option.title" @update:model-value="change(option, $event)" />
            <span class="text-sm text-cape-neutral-900 dark:text-white">{{ option.title }}</span>
            <span v-if="option.error" class="text-sm text-cape-danger-600 dark:text-cape-danger-400">{{ option.error }}</span>
            <span v-else-if="option.busy" class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">Saving…</span>
        </div>
    </div>
</template>
