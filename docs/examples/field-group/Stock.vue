<script setup>
import { computed, ref } from 'vue';
import { Button, FieldGroup, FieldSegment } from '@cape-ui/cape-ui/vue';

const stock = ref(14);
const reorderAt = 10;

const variant = computed(() => (stock.value === 0 ? 'danger' : stock.value <= reorderAt ? 'warning' : 'success'));
const wording = computed(() => ({ success: 'Enough in stock', warning: 'Reorder now', danger: 'Sold out' })[variant.value]);
</script>

<template>
    <div class="flex flex-col items-start gap-4">
        <FieldGroup label="Wool beanie, charcoal" :variant="variant">
            <FieldSegment label="In stock" :value="`${stock} pieces`" :state="variant" emphasize />
            <FieldSegment label="Reorder at" :value="`${reorderAt} pieces`" />
            <FieldSegment label="Advice" :value="wording" />
        </FieldGroup>
        <FieldGroup label="Supplier" muted>
            <FieldSegment label="Name" value="Halden Knitwear" />
            <FieldSegment label="Lead time" value="12 days" />
            <FieldSegment label="Last order" :value="null" />
        </FieldGroup>
        <div class="flex gap-2">
            <Button size="sm" variant="outlined" :disabled="stock === 0" @click="stock = Math.max(0, stock - 7)">Sell 7</Button>
            <Button size="sm" variant="outlined" @click="stock += 20">Receive 20</Button>
        </div>
    </div>
</template>
