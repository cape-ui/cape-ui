<script setup>
import { ref } from 'vue';
import { Button, MenuItem, Sheet } from '@cape-ui/cape-ui/vue';

const open = ref(false);
const last = ref('Nothing shared yet');

const ways = [
    { label: 'Copy link', description: 'Anyone in the workspace can open it', result: 'Link copied' },
    { label: 'Send by email', description: 'To the 12 people on the guest list', result: 'Email sent to 12 guests' },
    { label: 'Download as PDF', description: 'Two pages, A4', result: 'PDF downloaded' },
];

function share(way) {
    last.value = way.result;
    open.value = false;
}
</script>

<template>
    <div class="flex items-center gap-3">
        <Button variant="secondary" @click="open = true">Share itinerary</Button>
        <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ last }}</span>
    </div>

    <Sheet :open="open" title="Share itinerary" description="Lisbon offsite, 14 to 17 May" body-class="px-1 pt-1" @close="open = false">
        <div>
            <MenuItem v-for="way in ways" :key="way.label" :description="way.description" @click="share(way)">{{ way.label }}</MenuItem>
        </div>
    </Sheet>
</template>
