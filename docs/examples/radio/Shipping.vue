<script setup>
import { computed, ref } from 'vue';
import { Radio, RadioGroup } from '@cape-ui/cape-ui/vue';

const methods = [
    { value: 'standard', name: 'Standard', detail: '3 to 5 working days', price: 4.9 },
    { value: 'express', name: 'Express', detail: 'Next working day before noon', price: 12.5 },
    { value: 'pickup', name: 'Pick-up point', detail: 'Ready from Thursday', price: 0 },
    { value: 'bike', name: 'Bike courier', detail: 'Not available for this postcode', price: 7, disabled: true },
];
const GOODS = 86.4;

const method = ref('standard');
const money = (value) => (value ? `€ ${value.toFixed(2)}` : 'Free');
const total = computed(() => (GOODS + methods.find((entry) => entry.value === method.value).price).toFixed(2));
</script>

<template>
    <div class="max-w-md">
        <RadioGroup v-model="method" aria-label="Shipping method">
            <label v-for="entry in methods" :key="entry.value" class="flex items-start gap-3 py-1" :class="entry.disabled ? 'cursor-not-allowed' : 'cursor-pointer'">
                <Radio :value="entry.value" :disabled="entry.disabled" class="mt-0.5" />
                <span class="flex-1 text-sm" :class="entry.disabled ? 'text-cape-neutral-500 dark:text-cape-neutral-400' : 'text-cape-neutral-900 dark:text-white'">
                    {{ entry.name }}
                    <span class="block text-cape-neutral-500 dark:text-cape-neutral-400">{{ entry.detail }}</span>
                </span>
                <span class="text-sm tabular-nums text-cape-neutral-700 dark:text-cape-neutral-200">{{ money(entry.price) }}</span>
            </label>
        </RadioGroup>
        <div class="mt-3 flex justify-between border-t border-cape-neutral-200 pt-3 text-sm font-semibold text-cape-neutral-900 dark:border-white/10 dark:text-white">
            <span>Total with shipping</span><span class="tabular-nums">€ {{ total }}</span>
        </div>
    </div>
</template>
