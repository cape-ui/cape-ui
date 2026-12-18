<script setup>
import { ref } from 'vue';
import { Avatar, Button, ShimmerText } from '@cape-ui/cape-ui/vue';

const question = 'Which of our three warehouses had the fewest late shipments in February?';
const answer = ref('');
const thinking = ref(false);

async function ask() {
    answer.value = '';
    thinking.value = true;
    await new Promise((resolve) => setTimeout(resolve, 2600));
    thinking.value = false;
    answer.value = 'Malmö, with 9 late shipments out of 2,140. Tampere had 31 and Gdańsk 44.';
}
</script>

<template>
    <div class="max-w-lg space-y-3 text-sm">
        <div class="ml-auto w-fit max-w-sm rounded-cape-card bg-cape-neutral-100 px-3 py-2 text-cape-neutral-900 dark:bg-white/10 dark:text-cape-neutral-100">{{ question }}</div>
        <div v-if="thinking || answer" class="flex items-start gap-2">
            <Avatar name="Pilot" size="xs" />
            <ShimmerText v-if="thinking" text="Looking through the shipments …" class="pt-0.5" />
            <div v-else class="pt-0.5 text-cape-neutral-700 dark:text-cape-neutral-300">{{ answer }}</div>
        </div>
        <Button variant="primary" size="sm" :disabled="thinking" @click="ask">{{ answer ? 'Ask again' : 'Ask the assistant' }}</Button>
    </div>
</template>
