<script setup>
import { ref } from 'vue';
import { Combobox, FormField } from '@cape-ui/cape-ui/vue';

const locations = [
    { value: 'hall-a', label: 'Hall A', disabled: true },
    { value: 'a-01', label: 'Aisle 1, small parts', depth: 1 },
    { value: 'a-02', label: 'Aisle 2, small parts', depth: 1 },
    { value: 'a-03', label: 'Aisle 3, pallets', depth: 1 },
    { value: 'hall-b', label: 'Hall B', disabled: true },
    { value: 'b-01', label: 'Aisle 1, pallets', depth: 1 },
    { value: 'b-02', label: 'Aisle 2, cold storage', depth: 1 },
    { value: 'yard', label: 'Yard', disabled: true },
    { value: 'y-01', label: 'Container bay', depth: 1 },
    { value: 'y-02', label: 'Returns cage', depth: 1 },
];

const location = ref('a-03');
</script>

<template>
    <div class="max-w-xs">
        <FormField label="Storage location">
            <Combobox v-model="location" :options="locations" empty-value="" keep-ancestors placeholder="Choose a location" search-placeholder="Search locations…" all-label="Not stored yet" />
        </FormField>
    </div>
</template>
