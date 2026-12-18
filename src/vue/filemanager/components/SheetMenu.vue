<script setup>
import Icon from '../../icons/Icon.vue';
import MenuItem from '../../overlays/MenuItem.vue';

defineProps({
    /** The lines of the menu. Each item: `{ label, action, icon?, checked?, variant?, disabled? }`, or `{ divider: true }` for a separating line. */
    entries: { type: Array, default: () => [] },
});

const emit = defineEmits(['run']);
</script>

<template>
    <div role="menu">
        <template v-for="(entry, index) in entries" :key="index">
            <div v-if="entry.divider" class="my-1 border-t border-cape-neutral-200 dark:border-white/10"></div>
            <MenuItem v-else role="menuitem" class="min-h-12 gap-3 px-4" :variant="entry.variant ?? null" :disabled="entry.disabled ?? false" @click="emit('run', entry)">
                <template #icon>
                    <span class="flex h-5 w-5 shrink-0 items-center justify-center">
                        <Icon v-if="entry.icon" :name="entry.icon" class="h-5 w-5" />
                        <Icon v-else-if="entry.checked" name="cape:solid:check-mark" class="h-5 w-5 text-cape-primary-600 dark:text-cape-primary-400" />
                    </span>
                </template>
                <span class="flex-1 text-[15px]">{{ entry.label }}</span>
            </MenuItem>
        </template>
    </div>
</template>
