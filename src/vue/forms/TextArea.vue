<script setup>
import { computed, nextTick, onMounted, ref, useAttrs, watch } from 'vue';
import { growToText } from '../../core/forms/autoGrow.js';
import { textareaClasses } from '../../core/styles/fieldStyles.js';
import { useTheme } from '../context/theme.js';
import { useFormFieldAttributes } from './formField.js';

defineOptions({ inheritAttrs: false });

const props = defineProps({
    /** The text in the field. */
    modelValue: { type: [String, null], default: '' },
    /** The height of the field in lines of text; with `autoresize` the height it starts from. */
    rows: { type: [Number, String], default: 4 },
    /** The theme decides when unset. */
    size: { type: String, default: null },
    /** Sets the text in a monospaced font, for code, keys and identifiers. */
    mono: { type: Boolean, default: false },
    /** Locks the field and greys it out. */
    disabled: { type: Boolean, default: false },
    /** Shows the text without letting it be changed; it can still be selected and copied. */
    readonly: { type: Boolean, default: false },
    /** Tells the browser and screen readers that the field must be filled in. */
    required: { type: Boolean, default: false },
    /** Grey text shown while the field is empty. */
    placeholder: { type: String, default: '' },
    /** Grows with its text from `rows` up to `maxRows`, then scrolls. */
    autoresize: { type: Boolean, default: false },
    /** The number of lines an `autoresize` field grows to before it scrolls. Unset, it grows without limit. */
    maxRows: { type: Number, default: null },
    /** Draws the field red. Inside a FormField with an error this happens on its own. */
    invalid: { type: Boolean, default: false },
});

defineEmits([
    /** The typed text. */
    'update:modelValue',
]);

const attrs = useAttrs();
const fieldAttributes = useFormFieldAttributes(attrs);
const field = useTheme('field');
const area = ref(null);

const isInvalid = computed(() => props.invalid || Boolean(fieldAttributes.value['aria-invalid']));

const classes = computed(() =>
    textareaClasses({
        size: props.size ?? field.size,
        base: field.base,
        sizes: field.textareaSizes,
        mono: props.mono,
        extra: [isInvalid.value ? field.invalid ?? '' : '', attrs.class ?? ''].join(' '),
    }),
);

function fit() {
    growToText(area.value, props);
}

onMounted(fit);
watch(() => props.modelValue, () => nextTick(fit));

defineExpose({
    focus: () => area.value?.focus(),
    select: () => area.value?.select(),
    area,
});
</script>

<template>
    <textarea
        ref="area"
        :value="modelValue"
        :rows="rows"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :placeholder="placeholder"
        :class="['cape-text-area', classes, autoresize ? 'resize-none' : '']"
        :data-size="size ?? field.size"
        :aria-invalid="isInvalid || undefined"
        v-bind="{ ...attrs, ...fieldAttributes, class: undefined }"
        @input="$emit('update:modelValue', $event.target.value); fit()"
    ></textarea>
</template>
