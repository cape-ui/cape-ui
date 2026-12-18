<script setup>
import { ref } from 'vue';
import { Badge, Button, Card } from '@cape-ui/cape-ui/vue';

const lines = [
    { name: 'Walnut desk organiser', quantity: 1, price: 48.0 },
    { name: 'Linen notebook, A5', quantity: 3, price: 12.5 },
    { name: 'Brass page markers, set of 6', quantity: 2, price: 9.9 },
];
const shipping = 4.9;
const total = lines.reduce((sum, line) => sum + line.quantity * line.price, shipping);
const paying = ref(false);
const paid = ref(false);

const money = (value) => `€ ${value.toFixed(2)}`;

async function pay() {
    paying.value = true;
    await new Promise((resolve) => setTimeout(resolve, 1200));
    paying.value = false;
    paid.value = true;
}
</script>

<template>
    <Card :interactive="false" class="max-w-sm">
        <template #header>
            <div class="flex items-center justify-between">
                <h4 class="text-sm font-semibold text-cape-neutral-900 dark:text-cape-neutral-100">Order 20418</h4>
                <Badge :variant="paid ? 'success' : 'warning'">{{ paid ? 'Paid' : 'Awaiting payment' }}</Badge>
            </div>
        </template>
        <div class="space-y-2 text-sm text-cape-neutral-700 dark:text-cape-neutral-300">
            <div v-for="line in lines" :key="line.name" class="flex justify-between gap-4">
                <span>{{ line.quantity }} × {{ line.name }}</span>
                <span class="tabular-nums">{{ money(line.quantity * line.price) }}</span>
            </div>
            <div class="flex justify-between gap-4 text-cape-neutral-500 dark:text-cape-neutral-400">
                <span>Shipping</span>
                <span class="tabular-nums">{{ money(shipping) }}</span>
            </div>
        </div>
        <template #footer>
            <div class="flex items-center justify-between">
                <span class="text-sm font-semibold tabular-nums text-cape-neutral-900 dark:text-cape-neutral-100">Total {{ money(total) }}</span>
                <Button variant="cta" size="sm" :loading="paying" :disabled="paid" @click="pay">{{ paid ? 'Paid' : 'Pay now' }}</Button>
            </div>
        </template>
    </Card>
</template>
