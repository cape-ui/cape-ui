<script setup>
import { computed } from 'vue';
import Icon from '../../icons/Icon.vue';
import MenuItem from '../../overlays/MenuItem.vue';
import Popover from '../../overlays/Popover.vue';
import { MENU_WIDTH, menuAnchor, runEntry } from '../../../core/filemanager/contextMenu.js';

const props = defineProps({
    /** Where the menu opens, in viewport pixels: `{ x, y, alignRight? }`; `alignRight` puts its right edge at `x`. `null` keeps it closed. */
    position: { type: Object, default: null },
    /** The lines of the menu. Each item: `{ label, action, icon?, shortcut?, checked?, variant?, disabled? }`, or `{ divider: true }` for a separating line. */
    entries: { type: Array, default: () => [] },
});

const emit = defineEmits(['close']);

const anchor = computed(() => menuAnchor(props.position));
const run = (entry) => runEntry(entry, () => emit('close'));
</script>

<template>
    <Popover :anchor="anchor" :open="position !== null" :width="MENU_WIDTH" :offset="2" :z-index="61" @close="emit('close')">
        <div class="py-1" role="menu" @contextmenu.prevent="emit('close')">
            <template v-for="(entry, index) in entries" :key="index">
                <div v-if="entry.divider" class="my-1 border-t border-cape-neutral-100 dark:border-white/10"></div>
                <MenuItem v-else role="menuitem" :variant="entry.variant ?? null" :disabled="entry.disabled ?? false" @click="run(entry)">
                    <template #icon>
                        <span class="flex h-4 w-4 shrink-0 items-center justify-center">
                            <Icon v-if="entry.icon" :name="entry.icon" class="h-4 w-4" />
                            <span v-else-if="entry.checked" class="h-1.5 w-1.5 rounded-full bg-current"></span>
                        </span>
                    </template>
                    <span class="flex-1">{{ entry.label }}</span>
                    <kbd v-if="entry.shortcut" class="font-sans text-xs pointer-coarse:hidden text-cape-neutral-500 dark:text-cape-neutral-400">{{ entry.shortcut }}</kbd>
                </MenuItem>
            </template>
        </div>
    </Popover>
</template>
