<script setup>
import { ref } from 'vue';
import { BUILTIN_ICONS, FormField, Icon, IconPicker, TextField } from '@cape-ui/cape-ui/vue';

const icons = Object.keys(BUILTIN_ICONS)
    .filter((name) => name.startsWith('solid:'))
    .map((name) => `cape:${name}`);

const sets = [{ value: 'interface', label: 'Interface', icons }];

const name = ref('Favourites');
const icon = ref('cape:solid:star');
</script>

<template>
    <div class="flex w-full max-w-md flex-col gap-4">
        <div class="grid grid-cols-2 gap-3">
            <FormField label="Collection name">
                <TextField v-model="name" />
            </FormField>
            <FormField label="Icon">
                <IconPicker v-model="icon" :sets="sets" />
            </FormField>
        </div>
        <div class="flex items-center gap-2 text-sm font-medium text-cape-neutral-900 dark:text-cape-neutral-100">
            <Icon v-if="icon" :name="icon" class="h-5 w-5 text-cape-primary-600 dark:text-cape-primary-400" />
            {{ name || 'Untitled collection' }}
        </div>
    </div>
</template>
