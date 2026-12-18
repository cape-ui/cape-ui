<script setup>
import { reactive } from 'vue';
import { Button, Progress } from '@cape-ui/cape-ui/vue';

const quotas = reactive([
    { name: 'Storage', used: 31, limit: 50, unit: 'GB' },
    { name: 'Emails this month', used: 8600, limit: 10000, unit: '' },
    { name: 'Team seats', used: 10, limit: 10, unit: '' },
]);

function variant(quota) {
    const share = quota.used / quota.limit;

    if (share >= 1) {
        return 'danger';
    }

    return share >= 0.8 ? 'warning' : 'primary';
}

function addSeats() {
    quotas[2].limit += 5;
}
</script>

<template>
    <div class="max-w-md space-y-4">
        <div v-for="quota in quotas" :key="quota.name" class="space-y-1.5">
            <div class="flex justify-between text-sm">
                <span class="text-cape-neutral-900 dark:text-cape-neutral-100">{{ quota.name }}</span>
                <span class="tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ quota.used.toLocaleString('en') }} of {{ quota.limit.toLocaleString('en') }} {{ quota.unit }}</span>
            </div>
            <Progress :value="quota.used" :max="quota.limit" :variant="variant(quota)" :aria-label="quota.name" />
        </div>
        <Button size="sm" variant="secondary" @click="addSeats">Add five seats</Button>
    </div>
</template>
