<script setup>
import { Badge, provideIcons } from '@cape-ui/cape-ui/vue';

const outline = (d) => ({ box: '0 0 24 24', stroke: true, html: `<path stroke-linecap="round" stroke-linejoin="round" d="${d}" />` });

provideIcons({
    check: outline('m4.5 12.75 6 6 9-13.5'),
    clock: outline('M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z'),
    bolt: outline('m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z'),
    warning: outline('M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z'),
});
</script>

<template>
    <div class="flex flex-wrap items-center gap-2">
        <Badge variant="success" icon="check">Verified</Badge>
        <Badge variant="warning" icon="clock">Review pending</Badge>
        <Badge variant="danger" icon="warning">Card expired</Badge>
        <Badge color="#7c3aed" icon="bolt">Express</Badge>
        <Badge variant="primary">New</Badge>
    </div>
</template>
