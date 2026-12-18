<script setup>
import { ref } from 'vue';
import { Button, Menu, MenuGroup, MenuItem, MenuSeparator, MenuSub } from '@cape-ui/cape-ui/vue';

const density = ref('comfortable');
const columns = ref(['price']);

function toggle(column) {
    columns.value = columns.value.includes(column) ? columns.value.filter((entry) => entry !== column) : [...columns.value, column];
}
</script>

<template>
    <div class="flex flex-wrap items-start gap-x-8 gap-y-4">
        <Named name="click">
            <Menu trigger="click">
                <template #trigger="{ toggle: open }"><Button variant="outlined" @click="open">Every kind of item</Button></template>
                <MenuGroup label="MenuGroup">
                    <MenuItem>MenuItem</MenuItem>
                    <MenuItem description="A second line under the label">description</MenuItem>
                    <MenuItem :checked="density === 'comfortable'" @click="density = 'comfortable'">checked</MenuItem>
                    <MenuItem multiple keep-open :checked="columns.includes('price')" @click="toggle('price')">multiple, keep-open</MenuItem>
                    <MenuItem disabled>disabled</MenuItem>
                    <MenuItem href="#api">href</MenuItem>
                </MenuGroup>
                <MenuSub label="MenuSub" value="value">
                    <MenuItem>Inside the sub menu</MenuItem>
                </MenuSub>
                <MenuSeparator />
                <MenuItem variant="danger">variant danger</MenuItem>
            </Menu>
        </Named>
        <Named name="context">
            <Menu trigger="context">
                <template #trigger>
                    <div class="rounded-cape-card border border-dashed border-cape-neutral-300 px-4 py-2 text-sm text-cape-neutral-600 dark:border-white/20 dark:text-cape-neutral-300">Right-click here</div>
                </template>
                <MenuItem>Rename</MenuItem>
                <MenuItem variant="danger">Delete</MenuItem>
            </Menu>
        </Named>
        <Named v-for="align in ['start', 'end']" :key="align" :name="align">
            <Menu :align="align">
                <template #trigger="{ toggle: open }"><Button variant="outlined" @click="open">Open</Button></template>
                <MenuItem>Aligned {{ align }}</MenuItem>
            </Menu>
        </Named>
    </div>
</template>
