<script setup>
import { ref } from 'vue';
import { FormField, TreeSelect, provideHttpClient } from '@cape-ui/cape-ui/vue';

const departments = [
    { id: 1, name: 'Operations', path: 'Operations', depth: 0, selectable: false },
    { id: 11, name: 'Warehouse', path: 'Operations » Warehouse', depth: 1, selectable: true },
    { id: 12, name: 'Customer service', path: 'Operations » Customer service', depth: 1, selectable: true },
    { id: 2, name: 'Product', path: 'Product', depth: 0, selectable: false },
    { id: 21, name: 'Design', path: 'Product » Design', depth: 1, selectable: true },
    { id: 22, name: 'Engineering', path: 'Product » Engineering', depth: 1, selectable: false },
    { id: 221, name: 'Web shop', path: 'Product » Engineering » Web shop', depth: 2, selectable: true },
    { id: 222, name: 'Mobile app', path: 'Product » Engineering » Mobile app', depth: 2, selectable: true },
];

const requests = ref(0);

provideHttpClient({
    async get() {
        requests.value += 1;
        await new Promise((resolve) => setTimeout(resolve, 900));

        return { data: { data: departments } };
    },
});

const department = ref(221);
</script>

<template>
    <div class="max-w-md">
        <FormField label="Department" description="Edda Rasmussen, joined in March">
            <TreeSelect
                v-model="department"
                options-url="/api/departments"
                selected-path="Product » Engineering » Web shop"
                placeholder="Choose a department"
                search-placeholder="Search departments…"
                loading-label="Loading departments…"
                error-label="Could not load the departments."
                retry-label="Try again"
                empty-label="No department matches"
            />
        </FormField>
        <p class="mt-3 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">Department no. {{ department }} · {{ requests }} requests sent</p>
    </div>
</template>
