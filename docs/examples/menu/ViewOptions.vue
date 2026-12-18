<script setup>
import { ref } from 'vue';
import { Button, Menu, MenuGroup, MenuItem, MenuSeparator } from '@cape-ui/cape-ui/vue';

const sort = ref('Due date');
const shown = ref(['Assignee', 'Priority']);

const sorts = ['Due date', 'Priority', 'Last updated'];
const fields = ['Assignee', 'Priority', 'Estimate', 'Labels'];

function toggleField(field) {
    shown.value = shown.value.includes(field) ? shown.value.filter((entry) => entry !== field) : [...shown.value, field];
}
</script>

<template>
    <div class="flex items-center gap-3">
        <Menu :width="220">
            <template #trigger="{ toggle }">
                <Button variant="secondary" @click="toggle">View options</Button>
            </template>

            <MenuGroup label="Sort by">
                <MenuItem v-for="entry in sorts" :key="entry" :checked="sort === entry" @click="sort = entry">{{ entry }}</MenuItem>
            </MenuGroup>
            <MenuSeparator />
            <MenuGroup label="Show on cards">
                <MenuItem v-for="field in fields" :key="field" :checked="shown.includes(field)" multiple @click="toggleField(field)">{{ field }}</MenuItem>
            </MenuGroup>
        </Menu>
        <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">Sorted by {{ sort.toLowerCase() }}, showing {{ shown.join(', ').toLowerCase() || 'no fields' }}</span>
    </div>
</template>
