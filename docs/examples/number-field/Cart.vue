<script setup>
import { computed, ref } from 'vue';
import { NumberField } from '@cape-ui/cape-ui/vue';

const lines = ref([
    { name: 'Linen apron, slate', price: 38, quantity: 1, stock: 4 },
    { name: 'Oak chopping board', price: 54, quantity: 2, stock: 9 },
    { name: 'Beeswax polish, 250 ml', price: 12.5, quantity: 3, stock: 20 },
]);

const money = (value) => value.toLocaleString('en-GB', { style: 'currency', currency: 'EUR' });
const total = computed(() => money(lines.value.reduce((sum, line) => sum + line.price * (Number(line.quantity) || 0), 0)));
</script>

<template>
    <div class="max-w-lg">
        <div class="divide-y divide-cape-neutral-200 dark:divide-white/10">
            <div v-for="line in lines" :key="line.name" class="flex items-center gap-4 py-2.5">
                <div class="min-w-0 flex-1">
                    <div class="truncate text-sm text-cape-neutral-900 dark:text-white">{{ line.name }}</div>
                    <div class="text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ money(line.price) }} each, {{ line.stock }} in stock</div>
                </div>
                <NumberField
                    v-model="line.quantity"
                    stepper
                    min="0"
                    :max="line.stock"
                    class="w-28"
                    :aria-label="`Quantity of ${line.name}`"
                    decrease-label="One less"
                    increase-label="One more"
                />
                <span class="w-20 text-right text-sm tabular-nums text-cape-neutral-900 dark:text-white">{{ money(line.price * (Number(line.quantity) || 0)) }}</span>
            </div>
        </div>
        <div class="mt-3 flex justify-between border-t border-cape-neutral-200 pt-3 text-sm font-semibold text-cape-neutral-900 dark:border-white/10 dark:text-white">
            <span>Total</span><span class="tabular-nums">{{ total }}</span>
        </div>
    </div>
</template>
