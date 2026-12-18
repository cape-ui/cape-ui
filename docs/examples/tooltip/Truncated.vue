<script setup>
import { Tooltip } from '@cape-ui/cape-ui/vue';

const files = [
    { name: 'Supplier agreement Marlowe & Finch Packaging, signed copy, revision 4.pdf', size: '2.4 MB' },
    { name: 'Floor plan warehouse east wing with emergency exits.dwg', size: '18.1 MB' },
    { name: 'Notes.txt', size: '3 KB' },
];
</script>

<template>
    <div class="w-full max-w-sm divide-y divide-cape-neutral-200 dark:divide-white/10">
        <div v-for="file in files" :key="file.name" class="flex items-center gap-3 py-2 text-sm">
            <Tooltip :text="file.name" placement="bottom" class="min-w-0 flex-1">
                <span class="truncate text-cape-neutral-900 dark:text-cape-neutral-100">{{ file.name }}</span>
            </Tooltip>
            <span class="shrink-0 tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ file.size }}</span>
        </div>
    </div>
</template>
