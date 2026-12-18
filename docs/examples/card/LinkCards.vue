<script setup>
import { Card } from '@cape-ui/cape-ui/vue';

const guides = [
    { title: 'Set up your workspace', text: 'Invite the team and choose who may see what.', minutes: 4 },
    { title: 'Import your contacts', text: 'Bring a spreadsheet along and map its columns.', minutes: 6 },
    { title: 'Send the first invoice', text: 'From draft to paid, with reminders on the way.', minutes: 8 },
];
</script>

<template>
    <div class="grid max-w-2xl gap-4 sm:grid-cols-3">
        <Card v-for="guide in guides" :key="guide.title" href="#api">
            <h4 class="text-sm font-medium text-cape-neutral-900 dark:text-cape-neutral-100">{{ guide.title }}</h4>
            <div class="mt-1 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ guide.text }}</div>
            <template #footer>
                <span class="text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ guide.minutes }} min read</span>
            </template>
        </Card>
    </div>
</template>
