<script setup>
import { reactive } from 'vue';
import { Badge, Button, List, ListItem } from '@cape-ui/cape-ui/vue';

const integrations = reactive([
    { name: 'Ledgerline accounting', note: 'Synced 4 minutes ago', failed: false, busy: false },
    { name: 'Parcelhop shipping', note: 'The access key was rejected on the last sync', failed: true, busy: false },
    { name: 'Mailgrove newsletters', note: 'Synced yesterday at 23:10', failed: false, busy: false },
]);

async function reconnect(integration) {
    integration.busy = true;
    await new Promise((resolve) => setTimeout(resolve, 1300));
    integration.busy = false;
    integration.failed = false;
    integration.note = 'Synced just now';
}
</script>

<template>
    <List class="max-w-lg">
        <ListItem
            v-for="integration in integrations"
            :key="integration.name"
            :label="integration.name"
            :description="integration.note"
            :description-variant="integration.failed ? 'danger' : 'muted'"
        >
            <Button v-if="integration.failed" variant="secondary" size="sm" :loading="integration.busy" @click="reconnect(integration)">Reconnect</Button>
            <Badge v-else variant="success">Connected</Badge>
        </ListItem>
    </List>
</template>
