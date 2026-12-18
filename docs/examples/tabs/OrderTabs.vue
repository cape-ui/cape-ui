<script setup>
import { computed, ref } from 'vue';
import { Tabs } from '@cape-ui/cape-ui/vue';

const orders = [
    { number: '31007', customer: 'Bramble & Co.', total: '€ 214.00', state: 'open' },
    { number: '31008', customer: 'Odalys Ferreira', total: '€ 58.40', state: 'shipped' },
    { number: '31009', customer: 'Tannhaus Optik', total: '€ 1,090.00', state: 'open' },
    { number: '31010', customer: 'Mirela Kovač', total: '€ 76.90', state: 'returned' },
    { number: '31011', customer: 'Quillfeather Press', total: '€ 342.15', state: 'shipped' },
    { number: '31012', customer: 'Jonte Åkesson', total: '€ 19.90', state: 'open' },
];

const tab = ref('open');
const count = (state) => orders.filter((order) => order.state === state).length;

const items = [
    { key: 'open', label: 'Open', count: count('open') },
    { key: 'shipped', label: 'Shipped', count: count('shipped') },
    { key: 'returned', label: 'Returned', count: count('returned') },
    { key: 'all', label: 'All orders', count: orders.length },
];

const visible = computed(() => orders.filter((order) => tab.value === 'all' || order.state === tab.value));
</script>

<template>
    <div class="max-w-xl">
        <Tabs v-model="tab" :items="items" />
        <div class="divide-y divide-cape-neutral-200 px-3 dark:divide-white/10">
            <div v-for="order in visible" :key="order.number" class="flex items-center gap-4 py-2.5 text-sm">
                <span class="w-14 tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ order.number }}</span>
                <span class="flex-1 text-cape-neutral-900 dark:text-cape-neutral-100">{{ order.customer }}</span>
                <span class="tabular-nums text-cape-neutral-700 dark:text-cape-neutral-300">{{ order.total }}</span>
            </div>
        </div>
    </div>
</template>
