<script setup>
import { ref } from 'vue';
import { Button, ToastHost, provideToasts, useToast } from '@cape-ui/cape-ui/vue';

provideToasts();

const toast = useToast();

const berths = ref(['Berth 2 · Heron', 'Berth 4 · Low Tide', 'Berth 7 · Saltmarsh']);

function release(berth) {
    const at = berths.value.indexOf(berth);

    berths.value = berths.value.filter((entry) => entry !== berth);
    toast({
        variant: 'success',
        message: `${berth} released.`,
        action: {
            label: 'Undo',
            run: () => berths.value.splice(at, 0, berth),
        },
    });
}
</script>

<template>
    <ul class="flex flex-col gap-2">
        <li v-for="berth in berths" :key="berth" class="flex items-center gap-3">
            <span class="text-sm text-cape-neutral-900 dark:text-cape-neutral-100">{{ berth }}</span>
            <Button variant="ghost" size="sm" @click="release(berth)">Release</Button>
        </li>
        <li v-if="berths.length === 0" class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">No berths taken.</li>
    </ul>

    <ToastHost />
</template>
