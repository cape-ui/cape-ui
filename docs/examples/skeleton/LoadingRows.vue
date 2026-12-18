<script setup>
import { onMounted, ref } from 'vue';
import { Button, Skeleton, Table } from '@cape-ui/cape-ui/vue';

const DATA = [
    { sku: 'TR-4410', name: 'Trail runner, size 42', stock: 18 },
    { sku: 'TR-4412', name: 'Trail runner, size 44', stock: 3 },
    { sku: 'GT-2051', name: 'Gaiter, pair', stock: 64 },
    { sku: 'SK-0907', name: 'Merino sock, 3 pack', stock: 41 },
];
const rows = ref(null);

async function load() {
    rows.value = null;
    await new Promise((resolve) => setTimeout(resolve, 1600));
    rows.value = DATA;
}

onMounted(load);
</script>

<template>
    <div class="max-w-lg space-y-3">
        <Table dividers :aria-busy="!rows">
            <thead>
                <tr><th>SKU</th><th>Product</th><th>In stock</th></tr>
            </thead>
            <tbody v-if="rows" class="text-cape-neutral-700 dark:text-cape-neutral-300">
                <tr v-for="row in rows" :key="row.sku">
                    <td>{{ row.sku }}</td><td>{{ row.name }}</td><td class="tabular-nums">{{ row.stock }}</td>
                </tr>
            </tbody>
            <tbody v-else>
                <tr v-for="index in 4" :key="index">
                    <td><Skeleton :width="56" :height="20" /></td>
                    <td><Skeleton :width="index % 2 ? 160 : 120" :height="20" /></td>
                    <td><Skeleton :width="24" :height="20" /></td>
                </tr>
            </tbody>
        </Table>
        <Button variant="secondary" size="sm" :disabled="!rows" @click="load">Refresh</Button>
    </div>
</template>
