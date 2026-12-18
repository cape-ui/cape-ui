<script setup>
import Checkbox from '../forms/Checkbox.vue';

defineProps({
    /** Whether the box is ticked. */
    checked: { type: Boolean, default: false },
    /** Shows a dash instead of a tick, for a header box when only some rows are selected. */
    indeterminate: { type: Boolean, default: false },
    /** Locks the box and greys it out. */
    disabled: { type: Boolean, default: false },
    /** The accessible name of the box, such as "Select row". */
    label: { type: String, required: true },
});

const emit = defineEmits([
    /** The box was ticked or unticked. Carries whether it is now ticked. */
    'change',
]);
</script>

<template>
    <span class="cape-selection-box datagrid-selection-box mr-6 flex shrink-0 items-center" @click.stop>
        <Checkbox
            :model-value="checked"
            :indeterminate="indeterminate"
            :disabled="disabled"
            :aria-label="label"
            @update:model-value="emit('change', $event)"
        />
    </span>
</template>
