<script setup>
import { computed, ref } from 'vue';
import { Icon, TextField } from '@cape-ui/cape-ui/vue';

const customers = [
    { name: 'Alderney Glassworks', city: 'Bristol' },
    { name: 'Bramwell & Finch Tailors', city: 'York' },
    { name: 'Calloway Marine Supply', city: 'Plymouth' },
    { name: 'Dunmore Print House', city: 'Bristol' },
    { name: 'Eastcliff Bakery', city: 'Whitby' },
];

const term = ref('');
const matches = computed(() => {
    const needle = term.value.trim().toLowerCase();

    return customers.filter((customer) => `${customer.name} ${customer.city}`.toLowerCase().includes(needle));
});
</script>

<template>
    <div class="max-w-sm">
        <TextField v-model="term" type="search" placeholder="Search customers by name or city" aria-label="Search customers">
            <template #leading><Icon name="cape:solid:search" class="h-4 w-4" /></template>
        </TextField>
        <div class="mt-3 divide-y divide-cape-neutral-200 dark:divide-white/10">
            <div v-for="customer in matches" :key="customer.name" class="flex justify-between py-2 text-sm">
                <span class="text-cape-neutral-900 dark:text-white">{{ customer.name }}</span>
                <span class="text-cape-neutral-500 dark:text-cape-neutral-400">{{ customer.city }}</span>
            </div>
        </div>
        <div v-if="!matches.length" class="py-2 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">No customer matches “{{ term }}”.</div>
    </div>
</template>
