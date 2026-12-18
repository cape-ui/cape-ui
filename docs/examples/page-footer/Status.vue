<script setup>
import { ref } from 'vue';
import { Badge, Button, PageFooter } from '@cape-ui/cape-ui/vue';

const syncing = ref(false);
const syncedAt = ref('08:15');

async function sync() {
    syncing.value = true;
    await new Promise((resolve) => setTimeout(resolve, 1200));
    syncedAt.value = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    syncing.value = false;
}
</script>

<template>
    <PageFooter>
        <span class="flex items-center gap-2">
            <Badge :variant="syncing ? 'warning' : 'success'">{{ syncing ? 'Syncing' : 'Up to date' }}</Badge>
            Stock of the Quillon Street shop, last synced at {{ syncedAt }}
        </span>
        <template #end>
            <span>Tillbook 5.2</span>
            <Button variant="ghost" size="sm" :loading="syncing" @click="sync">Sync now</Button>
        </template>
    </PageFooter>
</template>
