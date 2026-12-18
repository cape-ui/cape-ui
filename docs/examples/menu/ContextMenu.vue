<script setup>
import { ref } from 'vue';
import { Menu, MenuItem, MenuSeparator } from '@cape-ui/cape-ui/vue';

const pinned = ref(false);
const colour = ref('Sand');
const log = ref('Right-click the card');
</script>

<template>
    <div class="flex items-center gap-4">
        <Menu trigger="context" label="Card actions">
            <template #trigger>
                <div class="w-64 cursor-context-menu rounded-cape-card bg-cape-neutral-50 p-4 ring-1 ring-cape-neutral-200 dark:bg-white/5 dark:ring-white/10">
                    <p class="text-sm font-semibold text-cape-neutral-900 dark:text-cape-neutral-100">{{ pinned ? 'Pinned: ' : '' }}Order new lab coats</p>
                    <p class="mt-1 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">Size chart is in the shared drive. Colour: {{ colour }}</p>
                </div>
            </template>

            <MenuItem @click="pinned = !pinned">{{ pinned ? 'Unpin' : 'Pin to top' }}</MenuItem>
            <MenuItem @click="colour = colour === 'Sand' ? 'Slate' : 'Sand'">Switch colour</MenuItem>
            <MenuSeparator />
            <MenuItem @click="log = 'Link copied'">Copy link</MenuItem>
        </Menu>
        <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ log }}</span>
    </div>
</template>
