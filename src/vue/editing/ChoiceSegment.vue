<script setup>
import Icon from '../icons/Icon.vue';
import { ref } from 'vue';
import { createChoiceSegment } from '../../core/editing/choiceSegment.js';
import { useController } from '../composables/useController.js';
import { useTranslator } from '../context/translator.js';
import Popover from '../overlays/Popover.vue';
import FieldSegment from './FieldSegment.vue';

const props = defineProps({
    /** The small caption above the value. */
    label: { type: String, required: true },
    /** The value of the current choice. Picking another emits `save` with the new value; the application writes it and passes it back. */
    modelValue: { type: [String, Number, Boolean], default: null },
    /** `{ value, label, hint?, state? }` rows. `hint` is a quieter line under the label; `state` (`neutral` · `success` · `warning` · `danger`) puts a coloured dot before the value while that option is chosen. */
    options: { type: Array, default: () => [] },
    /** Shows a spinner beside the value while the choice is being written. */
    saving: { type: Boolean, default: false },
    /** A message shown in place of the value when the write failed. Closing it brings the value back. */
    error: { type: String, default: '' },
    /** The stacking level of the list, for a segment inside a layer that sits higher. */
    zIndex: { type: Number, default: 60 },
});

const emit = defineEmits([
    /** Another option was picked; not for the one already chosen. Carries its value, for the application to write and pass back as the value. */
    'save',
    /** The message of a failed write was closed, with its cross or by picking the current option again. The value from before shows; clear `error`. */
    'cancel',
]);

const { t } = useTranslator();

const trigger = ref(null);
const menu = ref(null);

const { controller, view } = useController(createChoiceSegment, { read: () => props, emit, elements: { trigger: () => trigger.value, menu: () => menu.value } });
</script>

<template>
    <div ref="trigger" class="cape-choice-segment" :data-state="view.open ? 'open' : 'closed'" @click.stop="controller.toggle()">
        <FieldSegment
            :label="label"
            :value="view.selected ? view.selected.label : null"
            :state="view.selected?.state || ''"
            :saving="saving"
            :error="view.error"
            interactive
            :expanded="view.open"
            affordance="menu"
            @cancel="controller.dismiss()"
        />

        <Popover :anchor="trigger" :open="view.open" :width="224" :z-index="zIndex" @close="controller.close">
            <div ref="menu" role="menu" :aria-label="label" data-cape-menu class="cape-choice-segment__menu py-1" @keydown="controller.menuKeydown">
                <button
                    v-for="option in options"
                    :key="String(option.value)"
                    type="button"
                    role="menuitemradio"
                    :aria-checked="option.value === modelValue"
                    tabindex="-1"
                    :data-state="option.value === modelValue ? 'selected' : undefined"
                    @click="controller.pick(option)"
                    class="cape-choice-segment__option flex w-full items-start gap-2 px-3 py-1.5 text-left transition-colors hover:bg-cape-neutral-50 focus:outline-none focus-visible:bg-cape-neutral-100 dark:hover:bg-white/5 dark:focus-visible:bg-white/10"
                >
                    <span class="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
                        <Icon name="cape:solid:check-mark" v-if="option.value === modelValue" class="h-4 w-4 text-cape-primary-600 dark:text-cape-primary-400" />
                    </span>
                    <span class="min-w-0">
                        <span
                            class="block text-sm leading-tight"
                            :class="option.value === modelValue
                                ? 'font-semibold text-cape-primary-700 dark:text-cape-primary-300'
                                : 'text-cape-neutral-700 dark:text-cape-neutral-200'"
                        >{{ option.label }}</span>
                        <span v-if="option.hint" class="cape-choice-segment__hint mt-0.5 flex items-center gap-1 text-[11px] leading-tight text-cape-neutral-500 dark:text-cape-neutral-400">
                            <!-- The quieter line under an option's label; wins over its `hint`, and shows only for an option that has one. -->
                            <slot name="hint" :option="option">{{ option.hint }}</slot>
                        </span>
                    </span>
                </button>
            </div>
        </Popover>
    </div>
</template>
