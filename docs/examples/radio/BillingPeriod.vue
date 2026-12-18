<script setup>
import { computed, ref } from 'vue';
import { Radio, RadioGroup } from '@cape-ui/cape-ui/vue';

const periods = [
    { value: 'monthly', label: 'Monthly', perSeat: 14, note: 'Billed every month, cancel any time.' },
    { value: 'yearly', label: 'Yearly', perSeat: 11, note: 'Billed once a year, two months free.' },
    { value: 'biennial', label: 'Every two years', perSeat: 9, note: 'Billed every 24 months, the lowest price.' },
];
const SEATS = 6;

const period = ref('yearly');
const chosen = computed(() => periods.find((entry) => entry.value === period.value));
</script>

<template>
    <div>
        <RadioGroup v-model="period" orientation="horizontal" aria-label="Billing period">
            <label v-for="entry in periods" :key="entry.value" class="flex cursor-pointer items-center gap-2.5">
                <Radio :value="entry.value" />
                <span class="text-sm text-cape-neutral-900 dark:text-white">{{ entry.label }}</span>
            </label>
        </RadioGroup>
        <div class="mt-4 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">
            <span class="text-lg font-semibold tabular-nums text-cape-neutral-900 dark:text-white">€ {{ chosen.perSeat * SEATS }}</span>
            per month for {{ SEATS }} seats. {{ chosen.note }}
        </div>
    </div>
</template>
