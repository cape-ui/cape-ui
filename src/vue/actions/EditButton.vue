<script setup>
import Icon from '../icons/Icon.vue';
import { computed } from 'vue';
import Tooltip from '../overlays/Tooltip.vue';
import { useTheme } from '../context/theme.js';

const props = defineProps({
    /** Says what will be edited — the tooltip and the accessible name in one. */
    label: { type: String, required: true },
    /** Matches the value it sits beside; the theme decides when unset (`sm`). */
    size: { type: String, default: null },
});

const emit = defineEmits([
    /** The pencil was clicked. Carries the native click. */
    'click',
]);

const theme = useTheme('editButton');

const resolvedSize = computed(() => props.size ?? theme.size ?? 'sm');
const glyphClass = computed(() => theme.sizes[resolvedSize.value] ?? theme.sizes.sm);
</script>

<template>
    <!--
        Quiet until wanted: it appears when the pointer rests on what it edits, and slowly
        enough not to flicker while the pointer crosses the page. The container it belongs to
        carries `group/edit`.
    -->
    <Tooltip :text="label">
        <button
            type="button"
            @click="emit('click', $event)"
            :aria-label="label"
            :data-size="resolvedSize"
            class="cape-edit-button touch-target rounded p-0.5 text-cape-neutral-400 opacity-0 transition-opacity duration-[var(--cape-duration-hover)] hover:text-cape-neutral-700 focus-visible:opacity-100 group-hover/edit:opacity-100 [@media(hover:none)]:opacity-100 dark:text-cape-neutral-500 dark:hover:text-cape-neutral-300"
        >
            <Icon name="cape:outline:pencil" class="cape-edit-button__glyph" :class="glyphClass" stroke-width="1.8" />
        </button>
    </Tooltip>
</template>
