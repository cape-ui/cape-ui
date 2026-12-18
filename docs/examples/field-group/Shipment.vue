<script setup>
import { ref } from 'vue';
import { Button, FieldGroup, FieldSegment } from '@cape-ui/cape-ui/vue';

const steps = [
    { status: 'Label printed', state: 'neutral', customs: 'Not needed yet', customsState: 'neutral' },
    { status: 'Held at customs', state: 'warning', customs: 'Invoice missing', customsState: 'danger' },
    { status: 'Out for delivery', state: 'success', customs: 'Cleared', customsState: 'success' },
];

const at = ref(1);
</script>

<template>
    <div class="flex flex-col items-start gap-3">
        <FieldGroup label="Shipment to Saltmarsh Ceramics">
            <FieldSegment label="Tracking no." value="TW-4471-2096-GB" mono copy />
            <FieldSegment label="Carrier" value="Tidewell Logistics" />
            <FieldSegment label="Parcels" :value="3" />
            <FieldSegment label="Status" :value="steps[at].status" :state="steps[at].state" emphasize />
            <FieldSegment label="Customs" :value="steps[at].customs" :state="steps[at].customsState" />
        </FieldGroup>
        <Button size="sm" variant="outlined" @click="at = (at + 1) % steps.length">Next tracking event</Button>
    </div>
</template>
