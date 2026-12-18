<script setup>
import { computed, inject } from 'vue';
import { sameChoice } from '../../core/forms/choice.js';
import { RADIO_GROUP_KEY } from './radioGroup.js';
import { useTheme } from '../context/theme.js';

const props = defineProps({
    /** What this radio stands for; the value takes it when the radio is chosen. */
    value: { type: [String, Number, Boolean, Object], default: null },
    /** The chosen value. Leave out inside a RadioGroup, which carries it for all its radios. */
    modelValue: { type: [String, Number, Boolean, Object], default: undefined },
    /** The name the radios of one choice share. Inside a RadioGroup the group provides it. */
    name: { type: String, default: '' },
    /** Locks the radio and greys it out. A disabled group locks every radio inside. */
    disabled: { type: Boolean, default: false },
    /** Required when no visible label sits beside the radio. */
    ariaLabel: { type: String, default: '' },
    /** `sm`, `md` or `lg`; the group decides when unset, then the theme. */
    size: { type: String, default: null },
});

const emit = defineEmits([
    /** The `value` of this radio once it is chosen. Not emitted inside a `RadioGroup`, which holds the value. */
    'update:modelValue',
]);

const group = inject(RADIO_GROUP_KEY, null);

const marked = computed(() => sameChoice(group ? group.modelValue.value : props.modelValue, props.value));

const isDisabled = computed(() => props.disabled || (group?.disabled.value ?? false));

const name = computed(() => props.name || group?.name.value || undefined);

const choice = useTheme('choice');

const ring = computed(() => choice.radio === 'ring');

const sizeName = computed(() => props.size ?? group?.size?.value ?? choice.size ?? 'md');
const box = computed(() => choice.sizes[sizeName.value] ?? choice.sizes.md);

const boxClass = computed(() => {
    if (!marked.value) {
        return ['border-2', choice.boxes.off];
    }

    return ring.value ? [box.value.ring, 'bg-transparent', choice.ring] : ['border-2', choice.boxes.on];
});

function pick() {
    if (group) {
        group.select(props.value);

        return;
    }

    emit('update:modelValue', props.value);
}
</script>

<template>
    <span
        class="cape-radio relative inline-flex shrink-0 items-center justify-center"
        :class="[box.box, isDisabled ? 'opacity-50' : '']"
        :data-size="sizeName"
        :data-state="marked ? 'checked' : 'unchecked'"
        :data-disabled="isDisabled || undefined"
    >
        <input
            type="radio"
            class="cape-radio__input peer absolute -inset-[11px] z-10 m-0 cursor-pointer appearance-none rounded-full opacity-0 disabled:cursor-not-allowed"
            :name="name"
            :value="value"
            :checked="marked"
            :disabled="isDisabled"
            :aria-label="ariaLabel || undefined"
            @change="pick"
        />

        <span
            aria-hidden="true"
            class="cape-radio__halo pointer-events-none absolute -inset-[11px] rounded-full opacity-0 transition-opacity duration-[var(--cape-duration-fast)] peer-hover:opacity-[0.08] peer-focus-visible:opacity-[0.14] peer-active:opacity-[0.18] peer-disabled:opacity-0"
            :class="marked ? 'bg-cape-primary-500' : 'bg-cape-neutral-500 dark:bg-cape-neutral-300'"
        ></span>

        <span
            aria-hidden="true"
            class="cape-radio__box pointer-events-none relative flex h-full w-full items-center justify-center rounded-full duration-[var(--cape-duration-fast)]"
            :class="[boxClass, ring ? 'transition-[border-width,border-color,background-color] ease-out' : 'transition-colors']"
        >
            <span
                v-if="!ring"
                class="cape-radio__dot rounded-full bg-white transition-transform duration-[var(--cape-duration-fast)] ease-out"
                :class="[box.dot, marked ? 'scale-100' : 'scale-0']"
            ></span>
        </span>
    </span>
</template>
