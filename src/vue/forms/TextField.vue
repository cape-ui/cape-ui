<script setup>
import { computed, onBeforeUnmount, onBeforeUpdate, reactive, ref, useAttrs, useSlots, watch } from 'vue';
import Icon from '../icons/Icon.vue';
import { followWidth } from '../../core/selects/menuWidth.js';
import { FIELD_GLYPH, fieldClasses } from '../../core/styles/fieldStyles.js';
import { useTheme } from '../context/theme.js';
import { useFormFieldAttributes } from './formField.js';

defineOptions({ inheritAttrs: false });

const props = defineProps({
    /** The text in the field. */
    modelValue: { type: [String, Number, null], default: '' },
    /** Allowed: text | email | url | tel | password | search */
    type: { type: String, default: 'text' },
    /** The theme decides when unset. */
    size: { type: String, default: null },
    /** `left`, `right` or `center`. */
    align: { type: String, default: 'left' },
    /** Sets the text in a monospaced font, for code, keys and identifiers. */
    mono: { type: Boolean, default: false },
    /** Digits of equal width, so a changing number does not shift. */
    tabular: { type: Boolean, default: false },
    /** Locks the field and greys it out. */
    disabled: { type: Boolean, default: false },
    /** Shows the value without letting it be changed; it can still be selected and copied. */
    readonly: { type: Boolean, default: false },
    /** Tells the browser and screen readers that the field must be filled in. */
    required: { type: Boolean, default: false },
    /** Grey text shown while the field is empty. */
    placeholder: { type: String, default: '' },
    /** An icon from your icon set at the start, such as a magnifier on a search field. */
    icon: { type: String, default: null },
    /** A spinner at the end while a value is being saved or looked up; it takes the place of `trailing`. */
    loading: { type: Boolean, default: false },
    /** Draws the field red. Inside a FormField with an error this happens on its own. */
    invalid: { type: Boolean, default: false },
});

defineEmits([
    /** The typed text. */
    'update:modelValue',
]);

const attrs = useAttrs();
const slots = useSlots();
const fieldAttributes = useFormFieldAttributes(attrs);
const field = useTheme('field');
const input = ref(null);

// Slots are not reactive, so a slot that appears later, such as a clear button once there is a value, is noticed before each update.
const filled = reactive({ leading: Boolean(slots.leading), trailing: Boolean(slots.trailing) });

onBeforeUpdate(() => {
    filled.leading = Boolean(slots.leading);
    filled.trailing = Boolean(slots.trailing);
});

const leading = computed(() => Boolean(props.icon || filled.leading));
const trailing = computed(() => Boolean(props.loading || filled.trailing));
const affixed = computed(() => leading.value || trailing.value);
// The text ends before what stands at the end of the field; a glyph fits into the room the class keeps, a button may need more.
const TRAILING_ROOM = 36;
const end = ref(null);
const endWidth = ref(0);
const { follow, stop } = followWidth(() => end.value, (width) => {
    endWidth.value = width;
});
const endRoom = computed(() => (trailing.value && endWidth.value > TRAILING_ROOM ? { paddingRight: `${endWidth.value + 4}px` } : undefined));

watch(end, follow, { flush: 'post' });
onBeforeUnmount(stop);

const isInvalid = computed(() => props.invalid || Boolean(fieldAttributes.value['aria-invalid']));

const classes = computed(() =>
    fieldClasses({
        size: props.size ?? field.size,
        base: field.base,
        sizes: field.sizes,
        align: props.align,
        mono: props.mono,
        tabular: props.tabular,
        // With something inside the field the caller's class dresses the wrapper, so widths and margins keep their place.
        extra: [isInvalid.value ? field.invalid ?? '' : '', affixed.value ? '' : attrs.class ?? ''].join(' '),
    }),
);

const AFFIX = 'cape-text-field__affix pointer-events-none absolute inset-y-0 flex items-center ' + FIELD_GLYPH;

defineExpose({
    focus: () => input.value?.focus(),
    select: () => input.value?.select(),
    input,
});
</script>

<template>
    <!-- Without anything beside the input the frame takes no box, so the input stays one element when a spinner or a slot comes and goes. -->
    <span :class="affixed ? ['cape-text-field-frame relative block', attrs.class] : 'contents'" :shape="affixed ? attrs.shape : undefined">
        <span v-if="leading" :class="[AFFIX, 'left-0 pl-2.5']">
            <!-- A mark at the start of the field, such as a magnifier; wins over `icon`. -->
            <slot name="leading"><Icon :name="icon" class="h-4 w-4" /></slot>
        </span>
        <input
            ref="input"
            :type="type"
            :value="modelValue"
            :disabled="disabled"
            :readonly="readonly"
            :required="required"
            :placeholder="placeholder"
            :class="['cape-text-field', classes, leading ? 'pl-8' : '', trailing ? 'pr-9' : '']"
            :style="endRoom"
            :data-size="size ?? field.size"
            :aria-invalid="isInvalid || undefined"
            v-bind="{ ...attrs, ...fieldAttributes, class: undefined }"
            @input="$emit('update:modelValue', $event.target.value)"
        />
        <span v-if="trailing" ref="end" :class="[AFFIX, 'right-0 pr-2.5']">
            <Icon name="cape:outline:spinner-ring" v-if="loading" class="cape-text-field__spinner h-4 w-4 animate-spin" stroke-width="2.5" />
            <span v-else class="pointer-events-auto flex items-center">
                <!-- A small control at the end of the field, such as a button that reveals a secret; the spinner of `loading` takes its place. -->
                <slot name="trailing" />
            </span>
        </span>
    </span>
</template>
