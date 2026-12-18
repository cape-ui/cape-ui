<script setup>
import { Icon, IconButton } from '@cape-ui/cape-ui/vue';
</script>

<template>
    <div class="flex items-center gap-3">
        <span class="flex-1 text-sm text-cape-neutral-900 dark:text-white">Harbour tariff 2026, 14 pages</span>
        <IconButton label="How tariffs are calculated" href="#api" target="_self"><Icon name="cape:outline:information-circle" /></IconButton>
        <IconButton label="Open the tariff in a new tab" variant="secondary" href="#examples"><Icon name="cape:solid:download" /></IconButton>
    </div>
</template>
