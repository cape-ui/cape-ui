<script setup>
import { computed, ref } from 'vue';
import { Button, ButtonGroup } from '@cape-ui/cape-ui/vue';

const applicants = [
    { name: 'Mirela Tannhauser', role: 'Warehouse lead', city: 'Graz' },
    { name: 'Odran Whitlock', role: 'Route planner', city: 'Leeds' },
    { name: 'Sunniva Aldegren', role: 'Customer support', city: 'Malmö' },
    { name: 'Teodor Bálint', role: 'Fleet mechanic', city: 'Szeged' },
];

const index = ref(0);
const applicant = computed(() => applicants[index.value]);
</script>

<template>
    <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
            <div class="text-sm font-medium text-cape-neutral-900 dark:text-white">{{ applicant.name }}</div>
            <div class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ applicant.role }} · {{ applicant.city }}</div>
        </div>
        <div class="flex items-center gap-3">
            <span class="text-sm tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ index + 1 }} of {{ applicants.length }}</span>
            <ButtonGroup aria-label="Applicants">
                <Button variant="outlined" size="sm" :disabled="index === 0" @click="index--">Previous</Button>
                <Button variant="outlined" size="sm" :disabled="index === applicants.length - 1" @click="index++">Next</Button>
            </ButtonGroup>
        </div>
    </div>
</template>
