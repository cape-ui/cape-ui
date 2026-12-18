<script setup>
import { ref } from 'vue';
import { Button, Modal } from '@cape-ui/cape-ui/vue';

const reports = ref(['Quarterly revenue Q3', 'Churn by plan', 'Support workload']);
const pending = ref(null);
const deleting = ref(false);

async function remove() {
    deleting.value = true;
    await new Promise((resolve) => setTimeout(resolve, 800));
    reports.value = reports.value.filter((report) => report !== pending.value);
    deleting.value = false;
    pending.value = null;
}
</script>

<template>
    <div class="w-full max-w-sm divide-y divide-cape-neutral-200 dark:divide-white/10">
        <div v-for="report in reports" :key="report" class="flex items-center justify-between gap-3 py-2">
            <span class="text-sm text-cape-neutral-900 dark:text-cape-neutral-100">{{ report }}</span>
            <Button variant="ghost" size="sm" @click="pending = report">Delete</Button>
        </div>
        <div v-if="!reports.length" class="flex items-center justify-between gap-3 py-2 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">
            No reports left
            <Button variant="outlined" size="sm" @click="reports = ['Quarterly revenue Q3', 'Churn by plan', 'Support workload']">Restore</Button>
        </div>
    </div>

    <Modal :open="pending !== null" size="sm" :close-on-backdrop="false" :closable="!deleting" @close="pending = null">
        <p class="text-sm font-semibold text-cape-danger-600 dark:text-cape-danger-400">Delete "{{ pending }}"?</p>
        <p class="mt-2 text-sm text-cape-neutral-700 dark:text-cape-neutral-300">The report and its 14 scheduled deliveries are removed for everyone. This cannot be undone.</p>

        <template #footer>
            <Button variant="secondary" size="sm" :disabled="deleting" @click="pending = null">Keep report</Button>
            <Button variant="danger" size="sm" :loading="deleting" @click="remove">Delete report</Button>
        </template>
    </Modal>
</template>
