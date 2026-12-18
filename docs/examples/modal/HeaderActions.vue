<script setup>
import { ref } from 'vue';
import { Badge, Button, Modal } from '@cape-ui/cape-ui/vue';

const open = ref(false);
const approved = ref(false);

const lines = [
    { item: 'Oak desk, 160 cm', quantity: 4, price: '1,596.00' },
    { item: 'Monitor arm, dual', quantity: 4, price: '316.00' },
    { item: 'Delivery and assembly', quantity: 1, price: '120.00' },
];
</script>

<template>
    <div class="flex items-center gap-3">
        <Button variant="secondary" @click="open = true">Open quote Q-2291</Button>
        <Badge :variant="approved ? 'success' : 'warning'">{{ approved ? 'Approved' : 'Waiting for approval' }}</Badge>
    </div>

    <Modal :open="open" title="Quote Q-2291 · Nordlys Interiors" @close="open = false">
        <template #actions>
            <Button variant="ghost" size="sm" :disabled="!approved" @click="approved = false">Withdraw</Button>
            <Button variant="primary" size="sm" :disabled="approved" @click="approved = true">Approve</Button>
        </template>

        <table class="w-full text-sm">
            <thead>
                <tr class="text-left text-xs uppercase tracking-wide text-cape-neutral-500 dark:text-cape-neutral-400">
                    <th class="pb-2 font-medium">Item</th>
                    <th class="pb-2 text-right font-medium">Qty</th>
                    <th class="pb-2 text-right font-medium">Amount (EUR)</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-cape-neutral-200 dark:divide-white/10">
                <tr v-for="line in lines" :key="line.item" class="text-cape-neutral-800 dark:text-cape-neutral-200">
                    <td class="py-2">{{ line.item }}</td>
                    <td class="py-2 text-right tabular-nums">{{ line.quantity }}</td>
                    <td class="py-2 text-right tabular-nums">{{ line.price }}</td>
                </tr>
            </tbody>
        </table>
        <p class="mt-4 text-right text-sm font-semibold tabular-nums text-cape-neutral-900 dark:text-cape-neutral-100">Total 2,032.00</p>
    </Modal>
</template>
