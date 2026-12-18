<script setup>
import { Button, ToastHost, provideToasts, useToast } from '@cape-ui/cape-ui/vue';

provideToasts();

const toast = useToast();
</script>

<template>
    <div class="flex flex-wrap items-start gap-x-6 gap-y-4">
        <Named name="neutral"><Button variant="secondary" @click="toast.neutral('Your export is being prepared.')">Show</Button></Named>
        <Named name="info"><Button variant="secondary" @click="toast.info('Maintenance starts tonight at 23:00 and takes about ten minutes.')">Show</Button></Named>
        <Named name="success"><Button variant="secondary" @click="toast.success('Invoice 2026-0417 was sent to Larkspur Hotels.', 'Invoice sent')">Show</Button></Named>
        <Named name="warning"><Button variant="secondary" @click="toast.warning('Three of 48 rows had no postcode and were skipped.', 'Import finished with gaps')">Show</Button></Named>
        <Named name="danger"><Button variant="secondary" @click="toast.danger('The card ending in 4471 was declined.', 'Payment failed')">Show</Button></Named>
        <Named name="clear"><Button variant="ghost" @click="toast.clear()">Clear all</Button></Named>
    </div>

    <ToastHost close-label="Dismiss" />
</template>
