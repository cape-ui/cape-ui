<script setup>
import { ref } from 'vue';
import { Button, MenuItem } from '@cape-ui/cape-ui/vue';

const lastAction = ref('Nothing sent yet');

function send(how, close) {
    lastAction.value = how;
    close?.();
}
</script>

<template>
    <div class="flex items-center gap-3">
        <Button variant="primary" menu-label="More ways to send" @click="send('Sent now')">
            Send invoice
            <template #menu="{ close }">
                <MenuItem @click="send('Scheduled for Monday, 09:00', close)">Schedule for Monday</MenuItem>
                <MenuItem @click="send('Sent as a reminder', close)">Send as reminder</MenuItem>
                <MenuItem @click="send('Downloaded as PDF', close)">Download PDF instead</MenuItem>
            </template>
        </Button>
        <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ lastAction }}</span>
    </div>
</template>
