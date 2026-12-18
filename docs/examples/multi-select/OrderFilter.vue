<script setup>
import { computed, ref } from 'vue';
import { MultiSelect } from '@cape-ui/cape-ui/vue';

const states = [
    { value: 'new', label: 'New' },
    { value: 'packed', label: 'Packed' },
    { value: 'shipped', label: 'Shipped' },
    { value: 'returned', label: 'Returned' },
];

const orders = [
    { number: 'SO-7716', customer: 'Ines Kovalenko', state: 'new' },
    { number: 'SO-7715', customer: 'Jonah Whitlock', state: 'packed' },
    { number: 'SO-7712', customer: 'Mirela Stan', state: 'shipped' },
    { number: 'SO-7709', customer: 'Dario Mendel', state: 'returned' },
    { number: 'SO-7704', customer: 'Cleo Varga', state: 'shipped' },
];

const picked = ref(['new', 'packed']);
const shown = computed(() => orders.filter((order) => !picked.value.length || picked.value.includes(order.state)));
const labelOf = (state) => states.find((entry) => entry.value === state).label;
</script>

<template>
    <div class="max-w-md">
        <div class="flex">
            <MultiSelect v-model="picked" :options="states" placeholder="Status" all-label="All statuses" :menu-min-width="200" />
        </div>
        <div class="mt-3 divide-y divide-cape-neutral-200 text-sm dark:divide-white/10">
            <div v-for="order in shown" :key="order.number" class="flex items-center gap-3 py-2">
                <span class="w-20 font-mono text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ order.number }}</span>
                <span class="flex-1 text-cape-neutral-900 dark:text-cape-neutral-100">{{ order.customer }}</span>
                <span class="text-cape-neutral-500 dark:text-cape-neutral-400">{{ labelOf(order.state) }}</span>
            </div>
        </div>
    </div>
</template>
