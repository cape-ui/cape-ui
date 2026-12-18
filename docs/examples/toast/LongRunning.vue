<script setup>
import { ref } from 'vue';
import { Button, ToastHost, provideToasts, useToast } from '@cape-ui/cape-ui/vue';

provideToasts();

const toast = useToast();

const exporting = ref(false);

async function exportData() {
    exporting.value = true;

    const waiting = toast({ title: 'Preparing export', message: '8,240 bookings are being written to a spreadsheet.', duration: 0 });

    await new Promise((resolve) => setTimeout(resolve, 2500));

    toast.dismiss(waiting);
    toast.success('Bookings 2026.xlsx is in your downloads.', 'Export ready');
    exporting.value = false;
}
</script>

<template>
    <Button variant="secondary" :loading="exporting" @click="exportData">Export bookings</Button>

    <ToastHost />
</template>
