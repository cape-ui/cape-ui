<script setup>
import { FieldGroup, FieldSegment } from '@cape-ui/cape-ui/vue';

const states = ['neutral', 'success', 'warning', 'danger'];
</script>

<template>
    <div class="space-y-6">
        <div class="flex flex-wrap items-start gap-x-8 gap-y-4">
            <Named v-for="variant in states" :key="variant" :name="variant">
                <FieldGroup label="Cold store 2" :variant="variant">
                    <FieldSegment label="Temperature" value="4 °C" />
                    <FieldSegment label="Door" value="Closed" />
                </FieldGroup>
            </Named>
            <Named name="muted">
                <FieldGroup label="Cold store 2" muted>
                    <FieldSegment label="Temperature" value="4 °C" />
                    <FieldSegment label="Door" value="Closed" />
                </FieldGroup>
            </Named>
        </div>
        <div class="flex flex-wrap items-start gap-x-8 gap-y-4">
            <Named v-for="state in states" :key="state" :name="state">
                <FieldGroup label="Sensor">
                    <FieldSegment label="Status" :value="state" :state="state" />
                </FieldGroup>
            </Named>
            <Named name="emphasize"><FieldGroup label="Sensor"><FieldSegment label="Reading" value="4 °C" emphasize /></FieldGroup></Named>
            <Named name="mono"><FieldGroup label="Sensor"><FieldSegment label="Serial" value="TW-4471" mono /></FieldGroup></Named>
            <Named name="copy"><FieldGroup label="Sensor"><FieldSegment label="Serial" value="TW-4471" copy /></FieldGroup></Named>
        </div>
    </div>
</template>
