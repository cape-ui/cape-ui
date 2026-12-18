<script setup>
import { ref } from 'vue';
import { Button, ShimmerText } from '@cape-ui/cape-ui/vue';

const STEPS = ['Collecting the orders of March …', 'Adding up revenue per region …', 'Drawing the charts …'];
const step = ref('');
const ready = ref(false);

async function build() {
    ready.value = false;

    for (const text of STEPS) {
        step.value = text;
        await new Promise((resolve) => setTimeout(resolve, 1400));
    }

    step.value = '';
    ready.value = true;
}
</script>

<template>
    <div class="flex h-9 items-center gap-4">
        <Button variant="cta" :disabled="Boolean(step)" @click="build">Build the monthly report</Button>
        <ShimmerText v-if="step" :text="step" class="text-sm font-medium" />
        <span v-else-if="ready" class="text-sm text-cape-neutral-700 dark:text-cape-neutral-300">Report ready: 14 pages, 6 charts</span>
    </div>
</template>
