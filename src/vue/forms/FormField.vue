<script setup>
import { computed, useId } from 'vue';
import { provideFormField } from './formField.js';
import { useTheme } from '../context/theme.js';

/**
 * A control with its label, an optional hint beside the label, a description under it and an
 * error under the control. Cape controls inside pick up the label's id on their own.
 */
const props = defineProps({
    /** The name of the field, shown above the control and tied to it. The `label` slot wins when both are set. */
    label: { type: String, default: '' },
    /** A short note at the label's end, such as "Optional" or a limit. */
    hint: { type: String, default: '' },
    /** A sentence under the label that explains the field. The `description` slot wins when both are set. */
    description: { type: String, default: '' },
    /** A sentence shows under the control; `true` only marks the control as invalid. */
    error: { type: [String, Boolean], default: '' },
    /** Puts a red asterisk behind the label. The control inside still needs its own `required`. */
    required: { type: Boolean, default: false },
    /** `caption` · `label`; the theme decides when unset. */
    variant: { type: String, default: null },
});

const theme = useTheme('formField');

const id = useId();
const labelId = `${id}-label`;
const descriptionId = `${id}-description`;
const errorId = `${id}-error`;

const resolvedVariant = computed(() => props.variant ?? theme.variant ?? 'caption');
const look = computed(() => theme.variants?.[resolvedVariant.value] ?? theme.variants?.caption ?? {});
const errorText = computed(() => (typeof props.error === 'string' ? props.error : ''));

provideFormField({
    id,
    labelId,
    describedBy: computed(() => [props.description ? descriptionId : null, errorText.value ? errorId : null].filter(Boolean).join(' ') || undefined),
    invalid: computed(() => Boolean(props.error)),
});
</script>

<template>
    <div class="cape-form-field" :data-variant="resolvedVariant" :data-invalid="error ? true : undefined">
        <div v-if="label || hint || $slots.label || $slots.hint" :class="['cape-form-field__head', look.head]">
            <label :id="labelId" :for="id" :class="['cape-form-field__label', look.label]">
                <!-- The name of the field, for more than plain text; wins over `label`. -->
                <slot name="label">{{ label }}</slot><span v-if="required" class="cape-form-field__required ms-0.5 text-cape-danger-600 dark:text-cape-danger-400" aria-hidden="true">*</span>
            </label>
            <span v-if="hint || $slots.hint" :class="['cape-form-field__hint', look.hint]">
                <!-- A short note at the label's end; wins over `hint`. -->
                <slot name="hint">{{ hint }}</slot>
            </span>
        </div>
        <p v-if="description || $slots.description" :id="descriptionId" :class="['cape-form-field__description', look.description]">
            <!-- A sentence under the label that explains the field; wins over `description`. -->
            <slot name="description">{{ description }}</slot>
        </p>
        <div :class="['cape-form-field__control relative', label || description || $slots.label ? look.control : '']">
            <!-- The control, such as a `TextField`; Cape controls pick up the label and the invalid state on their own. -->
            <slot />
        </div>
        <p v-if="errorText" :id="errorId" :class="['cape-form-field__error', look.error]">{{ errorText }}</p>
    </div>
</template>
