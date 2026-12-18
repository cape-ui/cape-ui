<script setup>
import { computed, useAttrs } from 'vue';
import { nativeGroups, pickedValue } from '../../core/selects/nativeSelect.js';
import { fieldClasses } from '../../core/styles/fieldStyles.js';
import { useTheme } from '../context/theme.js';
import { useFormFieldAttributes } from '../forms/formField.js';

defineOptions({ inheritAttrs: false });

const props = defineProps({
    /** The value of the picked option, in the type the option carries it. */
    modelValue: { type: [String, Number, Boolean, null], default: null },
    /**
     * `{ value, label, depth?, disabled? }`. A `disabled` entry followed by deeper ones is the heading of
     * their group, any other shows but cannot be picked. Ignored when the default slot is used.
     * @type {Array<{ value: any, label: string, depth?: number, disabled?: boolean }>}
     */
    options: { type: Array, default: () => [] },
    /** The theme decides when unset. */
    size: { type: String, default: null },
    /** Locks the field and greys it out. */
    disabled: { type: Boolean, default: false },
    /** Tells the browser and screen readers that a choice must be made. */
    required: { type: Boolean, default: false },
    /** A first entry shown while nothing is picked; it cannot be chosen itself. */
    placeholder: { type: String, default: '' },
    /** Draws the field red. Inside a FormField with an error this happens on its own. */
    invalid: { type: Boolean, default: false },
});

const emit = defineEmits([
    /** The value of the picked option, in the type the option carries it; a string with slotted options. */
    'update:modelValue',
]);

function pick(raw) {
    emit('update:modelValue', pickedValue(props.options, raw));
}

const groups = computed(() => nativeGroups(props.options));

const attrs = useAttrs();
const fieldAttributes = useFormFieldAttributes(attrs);
const field = useTheme('field');
const isInvalid = computed(() => props.invalid || Boolean(fieldAttributes.value['aria-invalid']));

const classes = computed(() =>
    fieldClasses({
        size: props.size ?? field.size,
        base: field.base,
        sizes: field.sizes,
        extra: [isInvalid.value ? field.invalid ?? '' : '', attrs.class ?? '', 'pr-8 appearance-none bg-no-repeat'].join(' '),
    }),
);

/* A small caret drawn as a background — the browser default caret sits in the
 * padding and clips at h-9. Using bg-image keeps the field flush with the other
 * inputs and colours cleanly in dark mode via currentColor. */
const chevron = "url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='%236b7280'%3E%3Cpath d='M5.23 7.21a.75.75 0 0 1 1.06.02L10 10.94l3.71-3.71a.75.75 0 1 1 1.06 1.06l-4.24 4.25a.75.75 0 0 1-1.06 0L5.21 8.29a.75.75 0 0 1 .02-1.08Z'/%3E%3C/svg%3E\")";
</script>

<template>
    <select
        :value="modelValue"
        :disabled="disabled"
        :required="required"
        :class="['cape-select-field', classes]"
        :data-size="size ?? field.size"
        :style="{ backgroundImage: chevron, backgroundPosition: 'right 0.5rem center', backgroundSize: '1rem' }"
        v-bind="{ ...attrs, ...fieldAttributes, class: undefined }"
        :aria-invalid="isInvalid || undefined"
        @change="pick($event.target.value)"
    >
        <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
        <!-- Plain `<option>` and `<optgroup>` elements where a flat list is not enough; wins over `options`. -->
        <slot>
            <template v-for="entry in groups" :key="entry.value">
                <optgroup v-if="entry.options" :label="entry.label">
                    <option v-for="option in entry.options" :key="option.value" :value="option.value" :disabled="option.disabled">{{ option.label }}</option>
                </optgroup>
                <option v-else :value="entry.value" :disabled="entry.disabled">{{ entry.label }}</option>
            </template>
        </slot>
    </select>
</template>
