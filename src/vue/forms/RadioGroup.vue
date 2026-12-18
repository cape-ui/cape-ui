<script setup>
import { computed, provide } from 'vue';
import { useFormFieldGroupAttributes } from './formField.js';
import { nextRadioGroupName, RADIO_GROUP_KEY } from './radioGroup.js';

const props = defineProps({
    /** The `value` of the chosen radio; `null` while none is chosen. */
    modelValue: { type: [String, Number, Boolean, Object], default: null },
    /** The name the radios share in a submitted form. Unset, the group makes one up. */
    name: { type: String, default: '' },
    /** Locks every radio inside and greys it out. */
    disabled: { type: Boolean, default: false },
    /** `vertical` stacks the radios, `horizontal` sets them in a row that wraps. */
    orientation: { type: String, default: 'vertical' },
    /** `sm`, `md` or `lg` for every radio inside; the theme decides when unset. */
    size: { type: String, default: null },
    /** The accessible name of the group, the question the radios answer. Inside a FormField its label does this. */
    ariaLabel: { type: String, default: '' },
});

const emit = defineEmits([
    /** The `value` of the radio just chosen. */
    'update:modelValue',
]);

const fallbackName = nextRadioGroupName();

const fieldAttributes = useFormFieldGroupAttributes();
const labelledBy = computed(() => (props.ariaLabel ? undefined : fieldAttributes.value['aria-labelledby']));

provide(RADIO_GROUP_KEY, {
    name: computed(() => props.name || fallbackName),
    modelValue: computed(() => props.modelValue),
    disabled: computed(() => props.disabled),
    size: computed(() => props.size),
    select: (value) => emit('update:modelValue', value),
});
</script>

<template>
    <div
        role="radiogroup"
        :aria-label="ariaLabel || undefined"
        v-bind="fieldAttributes"
        :aria-labelledby="labelledBy"
        class="cape-radio-group flex"
        :data-orientation="orientation"
        :data-disabled="disabled || undefined"
        :class="orientation === 'horizontal' ? 'flex-row flex-wrap items-center gap-x-5 gap-y-2' : 'flex-col gap-2'"
    >
        <!-- The `Radio` buttons, each in a `<label>` with its words. -->
        <slot />
    </div>
</template>
