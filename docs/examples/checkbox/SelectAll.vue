<script setup>
import { computed, ref } from 'vue';
import { Button, Checkbox } from '@cape-ui/cape-ui/vue';

const shipments = ref([
    { id: 'SH-5521', to: 'Ravensholt Books, Aarhus', picked: true },
    { id: 'SH-5522', to: 'Pellinor Ceramics, Porto', picked: false },
    { id: 'SH-5523', to: 'Quince & Rye, Ghent', picked: true },
    { id: 'SH-5524', to: 'Tallis Outfitters, Bergen', picked: false },
]);
const printed = ref('');

const count = computed(() => shipments.value.filter((shipment) => shipment.picked).length);
const all = computed(() => count.value === shipments.value.length);

function toggleAll(value) {
    shipments.value.forEach((shipment) => { shipment.picked = value; });
}
</script>

<template>
    <div class="max-w-md">
        <label class="flex cursor-pointer items-center gap-3 border-b border-cape-neutral-200 pb-2.5 dark:border-white/10">
            <Checkbox :model-value="all" :indeterminate="count > 0 && !all" @update:model-value="toggleAll" />
            <span class="text-sm font-medium text-cape-neutral-900 dark:text-white">{{ count }} of {{ shipments.length }} shipments selected</span>
        </label>
        <label v-for="shipment in shipments" :key="shipment.id" class="flex cursor-pointer items-center gap-3 py-2.5">
            <Checkbox v-model="shipment.picked" />
            <span class="w-16 font-mono text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ shipment.id }}</span>
            <span class="text-sm text-cape-neutral-900 dark:text-white">{{ shipment.to }}</span>
        </label>
        <div class="mt-2 flex items-center gap-3">
            <Button variant="primary" :disabled="count === 0" @click="printed = `${count} labels sent to the printer`">Print labels</Button>
            <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ printed }}</span>
        </div>
    </div>
</template>
