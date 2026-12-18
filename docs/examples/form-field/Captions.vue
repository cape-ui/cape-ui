<script setup>
import { ref } from 'vue';
import { FieldCaption, FormField, TextField } from '@cape-ui/cape-ui/vue';

const reference = ref('Gate B, ask for Halvard');
</script>

<template>
    <div class="grid max-w-xl gap-x-6 gap-y-4 sm:grid-cols-3">
        <div>
            <FieldCaption>Booking</FieldCaption>
            <div class="mt-1.5 font-mono text-sm text-cape-neutral-900 dark:text-white">BK-70318</div>
        </div>
        <div>
            <FieldCaption>Pick-up</FieldCaption>
            <div class="mt-1.5 text-sm text-cape-neutral-900 dark:text-white">Tue 16 June, 08:30</div>
        </div>
        <div>
            <FieldCaption>Pallets</FieldCaption>
            <div class="mt-1.5 text-sm tabular-nums text-cape-neutral-900 dark:text-white">12</div>
        </div>
        <FormField label="Note for the driver" class="sm:col-span-3">
            <TextField v-model="reference" />
        </FormField>
    </div>
</template>
