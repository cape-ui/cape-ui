<script setup>
import { ref } from 'vue';
import { Slider } from '@cape-ui/cape-ui/vue';

const threshold = ref(18);
const status = ref('Saved: alert below 18 °C');
const requests = ref(0);

async function save() {
    const value = threshold.value;
    requests.value += 1;
    status.value = 'Saving…';
    await new Promise((resolve) => setTimeout(resolve, 700));
    status.value = `Saved: alert below ${value} °C`;
}
</script>

<template>
    <div class="max-w-md">
        <div class="mb-3 flex items-baseline justify-between">
            <span class="text-sm font-medium text-cape-neutral-900 dark:text-white">Greenhouse alert</span>
            <span class="text-lg font-semibold tabular-nums text-cape-neutral-900 dark:text-white">{{ threshold }} °C</span>
        </div>
        <Slider v-model="threshold" :min="5" :max="30" min-label="5 °C" max-label="30 °C" aria-label="Alert temperature" @commit="save" />
        <div class="mt-3 flex justify-between text-sm text-cape-neutral-500 dark:text-cape-neutral-400">
            <span>{{ status }}</span>
            <span class="tabular-nums">{{ requests }} {{ requests === 1 ? 'request' : 'requests' }} sent</span>
        </div>
    </div>
</template>
