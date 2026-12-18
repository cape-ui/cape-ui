<script setup>
import { ref } from 'vue';
import { Button, CodeBlock } from '@cape-ui/cape-ui/vue';

const lines = ['Reading 214 orders from Northgate', 'Booking 198 parcels with Fleetwing', 'Booking 16 parcels with Postal Union', 'Printing 428 labels on packing-2', 'Done in 41 seconds'];

const shown = ref(1);
const running = ref(false);

async function run() {
    running.value = true;
    for (shown.value = 1; shown.value < lines.length; shown.value++) {
        await new Promise((resolve) => setTimeout(resolve, 500));
    }
    running.value = false;
}
</script>

<template>
    <div class="flex max-w-xl flex-col items-start gap-3">
        <Button variant="secondary" size="sm" :loading="running" @click="run">Run the evening batch</Button>
        <CodeBlock :code="lines.slice(0, shown).join('\n')" :copyable="false" class="w-full" />
    </div>
</template>
