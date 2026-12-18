<script setup>
import { ref } from 'vue';
import { Button, Tooltip } from '@cape-ui/cape-ui/vue';

const seats = ref(5);
const limit = 5;
</script>

<template>
    <div class="flex flex-wrap items-center gap-3">
        <Tooltip :text="seats >= limit ? 'All 5 seats of the Starter plan are taken' : ''" :delay="0">
            <Button variant="primary" :disabled="seats >= limit" @click="seats++">Add member</Button>
        </Tooltip>
        <Button variant="ghost" @click="seats = seats >= limit ? 3 : limit">{{ seats >= limit ? 'Free two seats' : 'Fill all seats' }}</Button>
        <span class="text-sm tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ seats }} of {{ limit }} seats</span>
    </div>
</template>
