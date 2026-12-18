<script setup>
import { Badge } from '@cape-ui/cape-ui/vue';

const VARIANTS = { Delivered: 'success', 'In transit': 'info', 'Held at customs': 'warning', 'Delivery failed': 'danger', 'Label created': 'neutral' };

const shipments = [
    { number: 'SH-77301', to: 'Nordlicht Buchhandel, Tromsø', status: 'Delivered' },
    { number: 'SH-77302', to: 'Atelier Pavone, Bologna', status: 'In transit' },
    { number: 'SH-77303', to: 'Kestrel & Finch Ltd, Leeds', status: 'Held at customs' },
    { number: 'SH-77304', to: 'Café Miralda, Porto', status: 'Delivery failed' },
    { number: 'SH-77305', to: 'Studio Halvorsen, Aarhus', status: 'Label created' },
];
</script>

<template>
    <div class="max-w-lg divide-y divide-cape-neutral-200 dark:divide-white/10">
        <div v-for="shipment in shipments" :key="shipment.number" class="flex items-center justify-between gap-4 py-2.5">
            <div class="min-w-0">
                <div class="text-sm font-medium text-cape-neutral-900 dark:text-cape-neutral-100">{{ shipment.number }}</div>
                <div class="truncate text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ shipment.to }}</div>
            </div>
            <Badge :variant="VARIANTS[shipment.status]">{{ shipment.status }}</Badge>
        </div>
    </div>
</template>
