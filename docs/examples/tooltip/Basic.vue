<script setup>
import { ref } from 'vue';
import { Badge, Button, Tooltip } from '@cape-ui/cape-ui/vue';

const synced = ref('2 minutes ago');
</script>

<template>
    <div class="flex items-center gap-4">
        <Tooltip :text="`Last synchronised ${synced}`">
            <Badge variant="success">In sync</Badge>
        </Tooltip>
        <Tooltip text="Fetches new orders from all three shops">
            <Button variant="secondary" @click="synced = 'just now'">Sync now</Button>
        </Tooltip>
    </div>
</template>
