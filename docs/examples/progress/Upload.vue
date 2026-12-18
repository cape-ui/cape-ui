<script setup>
import { computed, onBeforeUnmount, ref } from 'vue';
import { Button, Progress } from '@cape-ui/cape-ui/vue';

const SIZE = 48.6;
const percent = ref(0);
let timer = null;

const running = computed(() => percent.value > 0 && percent.value < 100);
const text = computed(() => {
    if (percent.value === 100) {
        return 'Uploaded';
    }

    return running.value ? `${((SIZE * percent.value) / 100).toFixed(1)} of ${SIZE} MB` : 'Ready to upload';
});

function start() {
    clearInterval(timer);
    percent.value = 1;
    timer = setInterval(() => {
        percent.value = Math.min(100, percent.value + 7);

        if (percent.value === 100) {
            clearInterval(timer);
        }
    }, 250);
}

onBeforeUnmount(() => clearInterval(timer));
</script>

<template>
    <div class="max-w-md space-y-2">
        <div class="flex justify-between text-sm">
            <span class="font-medium text-cape-neutral-900 dark:text-cape-neutral-100">harvest-festival-film.mp4</span>
            <span class="tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ text }}</span>
        </div>
        <Progress :value="percent" :variant="percent === 100 ? 'success' : 'primary'" size="md" aria-label="Upload of harvest-festival-film.mp4" />
        <Button size="sm" variant="secondary" :disabled="running" @click="start">{{ percent === 100 ? 'Upload again' : 'Start upload' }}</Button>
    </div>
</template>
