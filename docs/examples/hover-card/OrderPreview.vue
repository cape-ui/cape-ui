<script setup>
import { Badge, HoverCard } from '@cape-ui/cape-ui/vue';

const orders = [
    { id: 'SO-10482', customer: 'Tidewater Cycles', total: '1,284.50', status: 'Packed', variant: 'info', items: ['12 × Inner tube 28"', '4 × Chain lube 100 ml', '1 × Workshop stand'] },
    { id: 'SO-10483', customer: 'Bramble & Co. Florists', total: '312.00', status: 'Shipped', variant: 'success', items: ['40 × Kraft sleeve, large', '6 × Ribbon roll, sage'] },
    { id: 'SO-10484', customer: 'Northgate Print Works', total: '2,960.00', status: 'On hold', variant: 'warning', items: ['8 × Toner set CMYK', '2 × Fuser unit'] },
];
</script>

<template>
    <div class="w-full max-w-md divide-y divide-cape-neutral-200 dark:divide-white/10">
        <div v-for="order in orders" :key="order.id" class="flex items-center gap-3 py-2 text-sm">
            <HoverCard :width="260" :open-delay="200">
                <span class="cursor-default font-medium tabular-nums text-cape-primary-600 dark:text-cape-primary-400">{{ order.id }}</span>
                <template #content>
                    <div class="p-4 text-sm">
                        <div class="flex items-center justify-between gap-2">
                            <p class="font-semibold text-cape-neutral-900 dark:text-cape-neutral-100">{{ order.customer }}</p>
                            <Badge :variant="order.variant">{{ order.status }}</Badge>
                        </div>
                        <p v-for="item in order.items" :key="item" class="mt-1 text-cape-neutral-600 dark:text-cape-neutral-300">{{ item }}</p>
                        <p class="mt-3 font-medium tabular-nums text-cape-neutral-900 dark:text-cape-neutral-100">EUR {{ order.total }}</p>
                    </div>
                </template>
            </HoverCard>
            <span class="min-w-0 flex-1 truncate text-cape-neutral-800 dark:text-cape-neutral-200">{{ order.customer }}</span>
            <span class="tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ order.total }}</span>
        </div>
    </div>
</template>
