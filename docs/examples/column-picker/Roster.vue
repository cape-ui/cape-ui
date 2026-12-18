<script setup>
import { computed, ref } from 'vue';
import { ColumnPicker } from '@cape-ui/cape-ui/vue';

const FIELDS = [
    { key: 'name', label: 'Name', locked: true },
    { key: 'role', label: 'Role' },
    { key: 'shift', label: 'Shift' },
    { key: 'phone', label: 'Extension' },
    { key: 'since', label: 'With us since' },
];

const START = ['name', 'role', 'shift'];

const crew = [
    { name: 'Ines Calloway', role: 'Dispatcher', shift: 'Early', phone: '214', since: 2019 },
    { name: 'Tobias Renner', role: 'Forklift driver', shift: 'Late', phone: '231', since: 2022 },
    { name: 'Maud Okafor', role: 'Shift lead', shift: 'Early', phone: '200', since: 2016 },
    { name: 'Levi Strand', role: 'Packer', shift: 'Night', phone: '247', since: 2024 },
];

const visible = ref([...START]);
const shown = computed(() => FIELDS.filter((field) => visible.value.includes(field.key)));
const changed = computed(() => visible.value.join() !== START.join());
</script>

<template>
    <div class="space-y-2">
        <div class="flex items-center justify-between">
            <span class="text-sm font-medium">Warehouse roster</span>
            <ColumnPicker :columns="FIELDS" :visible="visible" :changed="changed" label="Fields" reset-label="Back to the usual fields" @update="visible = $event" @reset="visible = [...START]" />
        </div>
        <div class="divide-y divide-cape-neutral-100 rounded-cape-card text-sm ring-1 ring-cape-neutral-200 dark:divide-white/10 dark:ring-white/10">
            <div v-for="person in crew" :key="person.name" class="flex flex-wrap gap-x-6 gap-y-1 px-4 py-2">
                <span v-for="field in shown" :key="field.key" :class="field.key === 'name' ? 'w-36 font-medium' : 'text-cape-neutral-600 dark:text-cape-neutral-300'">{{ person[field.key] }}</span>
            </div>
        </div>
    </div>
</template>
