<script setup>
import { ref } from 'vue';
import { vRipple } from '@cape-ui/cape-ui/vue';

const slots = ref([
    { time: '09:00', taken: false },
    { time: '09:30', taken: true },
    { time: '10:00', taken: false },
    { time: '10:30', taken: false },
    { time: '11:00', taken: true },
]);
const booked = ref('');
</script>

<template>
    <div>
        <div class="flex flex-wrap gap-2">
            <button
                v-for="slot in slots"
                :key="slot.time"
                v-ripple="!slot.taken"
                type="button"
                :aria-disabled="slot.taken"
                class="rounded-cape-control px-4 py-2 text-sm tabular-nums ring-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cape-primary-500"
                :class="[
                    slot.taken
                        ? 'cursor-not-allowed text-cape-neutral-500 dark:text-cape-neutral-400 line-through ring-cape-neutral-200 dark:ring-white/10'
                        : 'text-cape-neutral-900 ring-cape-neutral-300 hover:bg-cape-neutral-50 dark:text-white dark:ring-white/20 dark:hover:bg-white/5',
                    booked === slot.time ? 'bg-cape-primary-50 ring-cape-primary-500 dark:bg-cape-primary-500/15 dark:ring-cape-primary-400' : '',
                ]"
                @click="slot.taken || (booked = slot.time)"
            >
                {{ slot.time }}
            </button>
        </div>
        <div class="mt-3 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ booked ? `Fitting booked for ${booked}` : 'Pick a free slot for the fitting' }}</div>
    </div>
</template>
