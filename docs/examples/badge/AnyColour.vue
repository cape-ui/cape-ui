<script setup>
import { Badge } from '@cape-ui/cape-ui/vue';

const classes = [
    { name: 'Dinghy', color: '#0ea5e9' },
    { name: 'Keelboat', color: '#6366f1' },
    { name: 'Catamaran', color: '#db2777' },
    { name: 'Motor yacht', color: '#ca8a04' },
    { name: 'Rowing', color: '#0d9488' },
];
</script>

<template>
    <div class="flex flex-wrap gap-2">
        <Badge v-for="boat in classes" :key="boat.name" :color="boat.color">{{ boat.name }}</Badge>
    </div>
</template>
