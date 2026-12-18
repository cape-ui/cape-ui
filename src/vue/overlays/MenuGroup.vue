<script setup>
import { useId } from 'vue';

defineProps({
    /** The small heading above the entries of the group. The `label` slot wins when both are set. */
    label: { type: String, default: '' },
});

const id = useId();
</script>

<template>
    <div role="group" class="cape-menu-group" :aria-labelledby="label || $slots.label ? id : undefined">
        <div
            v-if="label || $slots.label"
            :id="id"
            class="cape-menu-group__label px-3 pb-1 pt-2 text-[10px] font-medium uppercase tracking-wide text-cape-neutral-500 dark:text-cape-neutral-400"
        >
            <!-- The small heading above the entries; wins over `label`. -->
            <slot name="label">{{ label }}</slot>
        </div>
        <!-- The entries of the group. -->
        <slot />
    </div>
</template>
