<script setup>
import { ref } from 'vue';
import { Alert, Button, Icon } from '@cape-ui/cape-ui/vue';

const state = ref('expiring');
const renewing = ref(false);

async function renew() {
    renewing.value = true;
    await new Promise((resolve) => setTimeout(resolve, 1400));
    renewing.value = false;
    state.value = 'renewed';
}
</script>

<template>
    <div class="max-w-lg">
        <Alert v-if="state === 'expiring'" variant="info" title="Your trial ends in 3 days" description="After that the workspace of Harbour & Pine becomes read-only. Nothing is deleted.">
            <template #icon><Icon name="cape:outline:information-circle" class="h-4 w-4" /></template>
            <template #actions>
                <Button variant="primary" size="sm" :loading="renewing" @click="renew">Extend by 14 days</Button>
                <Button variant="ghost" size="sm" @click="state = 'snoozed'">Remind me tomorrow</Button>
            </template>
        </Alert>
        <Alert v-else :variant="state === 'renewed' ? 'success' : 'neutral'" :title="state === 'renewed' ? 'Trial extended' : 'Reminder set'" :description="state === 'renewed' ? 'You have 17 days left.' : 'We will ask again tomorrow morning.'">
            <template #actions>
                <Button variant="ghost" size="sm" @click="state = 'expiring'">Undo</Button>
            </template>
        </Alert>
    </div>
</template>
