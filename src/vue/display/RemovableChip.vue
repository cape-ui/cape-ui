<script setup>
import Icon from '../icons/Icon.vue';
import IconButton from '../actions/IconButton.vue';

defineProps({
    /** The wording of the remove button, which the application owns. */
    removeLabel: { type: String, required: true },
    /** Locks the remove button. */
    disabled: { type: Boolean, default: false },
});

defineEmits([
    /** The cross was clicked; not while `disabled`. Taking the value out is up to you. */
    'remove',
]);
</script>

<template>
    <!--
        A value a list can be taken out of: the chip carries the wording, the cross sits inside it
        rather than beside it, so a wrapped row of them keeps every value and its handle together.
    -->
    <span class="cape-removable-chip removable-chip inline-flex items-center gap-1 rounded-cape-control bg-cape-neutral-100 pl-2.5 pr-1 text-xs text-cape-neutral-700 dark:bg-cape-neutral-800 dark:text-cape-neutral-300">
        <!-- The value the chip stands for, before the cross. -->
        <slot />

        <IconButton size="sm" :label="removeLabel" :disabled="disabled" @click="$emit('remove')">
            <Icon name="cape:solid:x-mark" />
        </IconButton>
    </span>
</template>
