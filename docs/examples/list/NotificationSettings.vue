<script setup>
import { computed, reactive } from 'vue';
import { List, ListItem, Switch } from '@cape-ui/cape-ui/vue';

const settings = reactive([
    { key: 'orders', label: 'New orders', description: 'An email for every order that comes in', on: true },
    { key: 'stock', label: 'Low stock', description: 'When fewer than five pieces are left', on: true },
    { key: 'digest', label: 'Weekly digest', description: 'Figures of the week, every Monday at 08:00', on: false },
    { key: 'tips', label: 'Product news', description: 'What is new, about once a month', on: false },
]);

const summary = computed(() => `${settings.filter((setting) => setting.on).length} of ${settings.length} notifications are on`);
</script>

<template>
    <div class="max-w-md">
        <List>
            <ListItem v-for="setting in settings" :key="setting.key" :label="setting.label" :description="setting.description">
                <Switch v-model="setting.on" :aria-label="setting.label" />
            </ListItem>
        </List>
        <div class="pt-2 text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ summary }}</div>
    </div>
</template>
