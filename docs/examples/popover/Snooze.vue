<script setup>
import { ref } from 'vue';
import { Button, MenuItem, Popover } from '@cape-ui/cape-ui/vue';

const trigger = ref(null);
const open = ref(false);
const snoozed = ref('');

const choices = ['Later today, 16:00', 'Tomorrow, 09:00', 'Next Monday, 09:00'];

function snooze(choice) {
    snoozed.value = choice;
    open.value = false;
}
</script>

<template>
    <div class="flex w-full max-w-md items-center justify-between gap-3">
        <div class="min-w-0 text-sm">
            <p class="truncate font-medium text-cape-neutral-900 dark:text-cape-neutral-100">Call Brightwater Dental about the renewal</p>
            <p class="text-cape-neutral-500 dark:text-cape-neutral-400">{{ snoozed ? `Snoozed until ${snoozed}` : 'Due today' }}</p>
        </div>
        <Button ref="trigger" variant="outlined" size="sm" @click="open = !open">Snooze</Button>
    </div>

    <Popover :anchor="trigger" :open="open" :width="220" align="end" @close="open = false">
        <div class="py-1">
            <MenuItem v-for="choice in choices" :key="choice" :checked="snoozed === choice" @click="snooze(choice)">{{ choice }}</MenuItem>
        </div>
    </Popover>
</template>
