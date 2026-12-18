<script setup>
import { CodeBlock } from '@cape-ui/cape-ui/vue';

const code = `export default {
    warehouse: 'Northgate',
    carriers: ['Fleetwing', 'Postal Union'],
    cutOff: '15:30',
    labels: { format: 'A6', copies: 2, printer: 'packing-2', fallbackPrinter: 'office-1', includeReturnSlip: true },
};`;
</script>

<template>
    <CodeBlock :code="code" filename="parcelkit.config.js" language="js" class="max-w-xl" />
</template>
