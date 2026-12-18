<script setup>
import { ref } from 'vue';
import { Combobox, FormField } from '@cape-ui/cape-ui/vue';

const database = [
    { value: 1041, label: 'Alder & Finch Interiors' },
    { value: 1042, label: 'Brightwater Studio' },
    { value: 1057, label: 'Calder Outfitters' },
    { value: 1063, label: 'Fennick & Lowe' },
    { value: 1078, label: 'Harlow Print Works' },
    { value: 1080, label: 'Juniper Lane Florists' },
    { value: 1094, label: 'Marrow Street Coffee' },
    { value: 1102, label: 'Northgate Bakery' },
    { value: 1115, label: 'Pellham Cycles' },
    { value: 1127, label: 'Quillon Books' },
    { value: 1133, label: 'Saltmarsh Ceramics' },
    { value: 1140, label: 'Tidewell Logistics' },
];

const recent = database.slice(1, 4);
const customer = ref(0);
const requests = ref(0);

async function searchCustomers(query) {
    requests.value += 1;
    await new Promise((resolve) => setTimeout(resolve, 700));

    return database.filter((entry) => entry.label.toLowerCase().includes(query.toLowerCase()));
}
</script>

<template>
    <div class="max-w-xs">
        <FormField label="Invoice to" description="Type to search all customers.">
            <Combobox
                v-model="customer"
                :options="recent"
                :fetch-options="searchCustomers"
                :fetch-delay="250"
                placeholder="Choose a customer"
                search-placeholder="Search customers…"
                loading-label="Searching customers…"
                empty-label="No customer with that name"
                all-label="No customer"
            />
        </FormField>
        <p class="mt-3 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">
            {{ customer ? `Customer no. ${customer}` : 'No customer chosen' }} · {{ requests }} requests sent
        </p>
    </div>
</template>
