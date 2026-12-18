<script setup>
import { ref } from 'vue';
import { Button, Modal } from '@cape-ui/cape-ui/vue';

const open = ref(false);

const changes = [
    { version: '4.2', text: 'Recurring bookings can now skip public holidays.' },
    { version: '4.1', text: 'Room plans export to PDF with one page per floor.' },
    { version: '4.0', text: 'New calendar with a week view for every instructor.' },
];
</script>

<template>
    <Button variant="secondary" @click="open = true">What's new</Button>

    <Modal :open="open" title="What's new in Studio Planner" size="sm" @close="open = false">
        <ul class="space-y-3">
            <li v-for="change in changes" :key="change.version" class="flex gap-3 text-sm">
                <span class="w-8 shrink-0 font-semibold tabular-nums text-cape-primary-600 dark:text-cape-primary-400">{{ change.version }}</span>
                <span class="text-cape-neutral-700 dark:text-cape-neutral-300">{{ change.text }}</span>
            </li>
        </ul>

        <template #footer>
            <Button variant="primary" size="sm" @click="open = false">Got it</Button>
        </template>
    </Modal>
</template>
