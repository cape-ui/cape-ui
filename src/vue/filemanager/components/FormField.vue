<script setup>
import FieldCaption from '../../forms/FieldCaption.vue';

defineProps({
    /** The caption above the field. */
    label: { type: String, required: true },
    /** A message shown in red below the field. */
    error: { type: String, default: '' },
});
</script>

<template>
    <label class="block space-y-1">
        <FieldCaption class="block">{{ label }}</FieldCaption>
        <slot />
        <span v-if="error" class="block text-xs text-cape-danger-600 dark:text-cape-danger-400">{{ error }}</span>
    </label>
</template>
