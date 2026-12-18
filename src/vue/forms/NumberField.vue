<script setup>
import Icon from '../icons/Icon.vue';
import { computed, useAttrs } from 'vue';
import { FIELD_PLACEHOLDER, fieldClasses } from '../../core/styles/fieldStyles.js';
import { useTheme } from '../context/theme.js';
import { createNumberField } from '../../core/forms/numberField.js';
import { useController } from '../composables/useController.js';
import { useFormFieldAttributes } from './formField.js';

defineOptions({ inheritAttrs: false });

const props = defineProps({
    /** The number in the field. An emptied field gives `null`. */
    modelValue: { type: [Number, String, null], default: null },
    /** `sm`, `md` or `lg`, the heights of every field. The theme decides when unset. */
    size: { type: String, default: null },
    /** `right`, `left` or `center`. Numbers stand on the right so that digits line up in a column. */
    align: { type: String, default: 'right' },
    /** Digits of equal width, so a changing number does not shift. */
    tabular: { type: Boolean, default: true },
    /** The smallest value allowed. The minus of the stepper stops here. */
    min: { type: [Number, String], default: null },
    /** The largest value allowed. The plus of the stepper stops here. */
    max: { type: [Number, String], default: null },
    /** How far one press of the stepper or the arrow keys moves the value; 1 when unset. */
    step: { type: [Number, String], default: null },
    /** Locks the field and greys it out. */
    disabled: { type: Boolean, default: false },
    /** Shows the value without letting it be changed; it can still be selected and copied. */
    readonly: { type: Boolean, default: false },
    /** Tells the browser and screen readers that the field must be filled in. */
    required: { type: Boolean, default: false },
    /** Grey text shown while the field is empty. */
    placeholder: { type: String, default: '' },
    /** Marks the field as wrong; inside a FormField with an error this happens on its own. */
    invalid: { type: Boolean, default: false },
    /** A short unit shown inside the field before the number: "€", "#". Long words do not fit. */
    prefix: { type: String, default: '' },
    /** A short unit shown inside the field after the number: "kg", "cm", "%". */
    suffix: { type: String, default: '' },
    /** Puts a minus and a plus beside the value, for the small counts a pointer is faster at. */
    stepper: { type: Boolean, default: false },
    /** The accessible name of the minus button of the stepper; the application owns the words. */
    decreaseLabel: { type: String, default: '' },
    /** The accessible name of the plus button of the stepper. */
    increaseLabel: { type: String, default: '' },
});

const emit = defineEmits([
    /** The typed or stepped number, `null` once the field is emptied. */
    'update:modelValue',
]);

const attrs = useAttrs();
const fieldAttributes = useFormFieldAttributes(attrs);

const field = useTheme('field');
const sizeClass = computed(() => field.sizes[props.size ?? field.size] ?? field.sizes.md);

const affixed = computed(() => Boolean(props.prefix || props.suffix));
const isInvalid = computed(() => props.invalid || Boolean(fieldAttributes.value['aria-invalid']));
const invalidClass = computed(() => (isInvalid.value ? field.invalid ?? '' : ''));

const classes = computed(() =>
    fieldClasses({
        size: props.size ?? field.size,
        base: field.base,
        sizes: field.sizes,
        align: props.align,
        tabular: props.tabular,
        // With a unit in the field the caller's class dresses the frame around it, so the
        // margins and rings it brings keep sitting where they did.
        extra: [invalidClass.value, affixed.value ? '' : (attrs.class ?? '')].join(' '),
    }),
);

const affixClasses = computed(() => [
    'relative block',
    'rounded-cape-control',
    attrs.class ?? '',
]);

const { controller, view } = useController(createNumberField, { read: () => props, emit });

const stepperFrame = computed(() => [
    'inline-flex items-center overflow-hidden',
    isInvalid.value ? field.frameInvalid : field.frame,
    'rounded-cape-control',
    sizeClass.value,
    props.disabled ? 'cursor-not-allowed opacity-60' : '',
    attrs.class ?? '',
]);

const STEP_BUTTON =
    'flex h-full shrink-0 items-center justify-center px-2 text-cape-neutral-500 transition-colors focus-visible:-outline-offset-2 ' +
    'hover:bg-cape-neutral-100 hover:text-cape-neutral-700 active:bg-cape-neutral-200 disabled:cursor-not-allowed disabled:opacity-40 ' +
    'disabled:hover:bg-transparent dark:text-cape-neutral-400 dark:hover:bg-white/5 dark:hover:text-cape-neutral-200 dark:active:bg-white/15';

/** The spin buttons of the native control would sit next to ours saying the same thing. */
const STEP_INPUT =
    'h-full w-full min-w-0 border-0 bg-transparent px-1 text-center tabular-nums ' + FIELD_PLACEHOLDER + ' focus:outline-none ' +
    'dark:text-cape-neutral-100 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none ' +
    '[&::-webkit-outer-spin-button]:appearance-none';
</script>

<template>
    <span v-if="stepper" class="cape-number-field" data-variant="stepper" :data-size="size ?? field.size" :data-disabled="disabled || undefined" :class="stepperFrame" :shape="attrs.shape">
        <button
            type="button"
            :class="['cape-number-field__step', STEP_BUTTON]"
            :disabled="disabled || readonly || view.atLower"
            :aria-label="decreaseLabel || undefined"
            @click="controller.bump(-1)"
        >
            <Icon name="cape:solid:minus" class="h-4 w-4" />
        </button>

        <input
            type="number"
            :value="modelValue"
            :min="min ?? undefined"
            :max="max ?? undefined"
            :step="step ?? undefined"
            :disabled="disabled"
            :readonly="readonly"
            :required="required"
            :placeholder="placeholder"
            :class="STEP_INPUT"
            v-bind="{ ...attrs, ...fieldAttributes, class: undefined }"
            :aria-invalid="isInvalid || undefined"
            @input="controller.input"
        />

        <button
            type="button"
            :class="['cape-number-field__step', STEP_BUTTON]"
            :disabled="disabled || readonly || view.atUpper"
            :aria-label="increaseLabel || undefined"
            @click="controller.bump(1)"
        >
            <Icon name="cape:solid:plus" class="h-4 w-4" />
        </button>
    </span>

    <span v-else-if="affixed" class="cape-number-field" data-variant="affixed" :data-size="size ?? field.size" :data-disabled="disabled || undefined" :class="affixClasses" :shape="attrs.shape">
        <span v-if="prefix" class="cape-number-field__affix pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5 text-xs text-cape-neutral-500 dark:text-cape-neutral-400">
            {{ prefix }}
        </span>

        <input
            type="number"
            :value="modelValue"
            :min="min ?? undefined"
            :max="max ?? undefined"
            :step="step ?? undefined"
            :disabled="disabled"
            :readonly="readonly"
            :required="required"
            :placeholder="placeholder"
            :class="[classes, prefix ? 'pl-8' : '', suffix ? 'pr-8' : '']"
            v-bind="{ ...attrs, ...fieldAttributes, class: undefined }"
            :aria-invalid="isInvalid || undefined"
            @input="controller.input"
        />

        <span v-if="suffix" class="cape-number-field__affix pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-xs text-cape-neutral-500 dark:text-cape-neutral-400">
            {{ suffix }}
        </span>
    </span>

    <input
        v-else
        type="number"
        :value="modelValue"
        :min="min ?? undefined"
        :max="max ?? undefined"
        :step="step ?? undefined"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :placeholder="placeholder"
        :class="['cape-number-field', classes]"
        :data-size="size ?? field.size"
        v-bind="{ ...attrs, ...fieldAttributes, class: undefined }"
        :aria-invalid="isInvalid || undefined"
        @input="controller.input"
    />
</template>
