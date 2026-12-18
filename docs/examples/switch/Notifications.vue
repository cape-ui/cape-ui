<script setup>
import { ref } from 'vue';
import { Switch } from '@cape-ui/cape-ui/vue';

const settings = ref([
    { key: 'orders', title: 'New orders', detail: 'An email for every order that comes in.', on: true, state: '' },
    { key: 'stock', title: 'Low stock', detail: 'When an item drops below five pieces.', on: true, state: '' },
    { key: 'digest', title: 'Weekly digest', detail: 'Sales and returns, every Monday at 07:00.', on: false, state: '' },
]);

async function save(setting, value) {
    setting.on = value;
    setting.state = 'Saving…';
    await new Promise((resolve) => setTimeout(resolve, 700));
    setting.state = value ? 'Saved, on' : 'Saved, off';
}
</script>

<template>
    <div class="max-w-md divide-y divide-cape-neutral-200 dark:divide-white/10">
        <label v-for="setting in settings" :key="setting.key" class="flex cursor-pointer items-center gap-4 py-3">
            <span class="flex-1 text-sm font-medium text-cape-neutral-900 dark:text-white">
                {{ setting.title }}
                <span class="block font-normal text-cape-neutral-500 dark:text-cape-neutral-400">{{ setting.detail }}</span>
            </span>
            <span class="w-20 text-right text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ setting.state }}</span>
            <Switch :model-value="setting.on" @update:model-value="save(setting, $event)" />
        </label>
    </div>
</template>
