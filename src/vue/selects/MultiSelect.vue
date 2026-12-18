<script setup>
import Icon from '../icons/Icon.vue';
import { computed, ref, useAttrs } from 'vue';
import { useFormFieldAttributes } from '../forms/formField.js';
import Checkbox from '../forms/Checkbox.vue';
import IconButton from '../actions/IconButton.vue';
import Popover from '../overlays/Popover.vue';
import { selectVariant } from '../../core/styles/selectVariants.js';
import { useTheme } from '../context/theme.js';
import { useTranslator } from '../context/translator.js';
import { createMultiSelect } from '../../core/selects/multiSelect.js';
import { useController } from '../composables/useController.js';

/**
 * Several answers to one question, where the Combobox takes exactly one.
 *
 * The trigger names what was picked, up to a few of them, and trails off beyond that: a
 * trigger that grew with every pick would move everything beside it in the toolbar.
 */
const { t } = useTranslator();

const props = defineProps({
    /**
     * The values of the ticked options.
     *
     * @type {Array<string|number>}
     */
    modelValue: { type: Array, default: () => [] },
    /** A plain map of value to label, or a list of `{ value, label }`; whatever else an entry carries reaches the `option` slot. */
    options: { type: [Object, Array], default: () => ({}) },
    /** Text on the trigger while nothing is picked. */
    placeholder: { type: String, default: '' },
    /** Names the state of having picked nothing, and labels the control that returns to it; "All" when unset. */
    allLabel: { type: String, default: '' },
    /** Shown in the list when there are no options; "No match" when unset. */
    emptyLabel: { type: String, default: '' },
    /** How many picks the trigger names before it trails off. */
    previewLimit: { type: Number, default: 3 },
    /** How long a single name may get in the trigger; the list itself keeps the full wording. */
    previewChars: { type: Number, default: 14 },
    /** Marks a wrong or missing choice in red. Inside a FormField with an error it is set without being passed. */
    invalid: { type: Boolean, default: false },
    /** `filter` takes the primary colour while something is picked; `field` is a plain form control. */
    variant: { type: String, default: 'filter' },
    /** `sm`, `md` or `lg`, the heights of every field. The theme decides when unset. */
    size: { type: String, default: null },
    /** `'trigger'` matches the trigger and follows it; `'content'` lets the list take the width of its entries; a number fixes the width in pixels. */
    menuWidth: { type: [Number, String], default: 'trigger' },
    /** The least width of the list in pixels while `menuWidth` is `'trigger'`. Unset, a `filter` keeps 288 and a `field` follows its trigger. */
    menuMinWidth: { type: Number, default: null },
    /** The height in pixels the list may reach before it scrolls. */
    menuHeight: { type: Number, default: 320 },
});

const emit = defineEmits([
    /** The values of every ticked option, in the order of the list; an empty array once all are let go. */
    'update:modelValue',
]);


const triggerEl = ref(null);

const { controller, view } = useController(createMultiSelect, {
    read: () => props,
    emit,
    elements: { trigger: () => triggerEl.value },
});

const selectTheme = useTheme('select');
const skin = computed(() => selectVariant(props.variant, 'filter', selectTheme.variants));
const field = useTheme('field');
const fieldAttributes = useFormFieldAttributes(useAttrs());
const isInvalid = computed(() => props.invalid || Boolean(fieldAttributes.value['aria-invalid']));
const sizeName = computed(() => props.size ?? field.size ?? 'md');
const sizeClass = computed(() => field.sizes[sizeName.value] ?? field.sizes.md);
</script>

<template>
    <div class="cape-multi-select relative" :data-variant="variant" :data-size="sizeName" :data-state="view.state" :data-count="view.count">
        <div
            ref="triggerEl"
            @click="controller.toggleOpen"
            :class="['cape-multi-select__trigger', skin.base, sizeClass, 'cursor-pointer', view.count > 0 ? skin.on : skin.off, isInvalid ? field.invalid ?? '' : '']"
        >
            <button
                type="button"
                :id="$attrs.id ? undefined : fieldAttributes.id"
                :aria-describedby="fieldAttributes['aria-describedby']"
                :aria-invalid="isInvalid || undefined"
                :aria-expanded="view.open"
                class="flex min-w-0 flex-1 items-center text-left focus:outline-none"
            >
                <span class="max-w-[18rem] truncate">{{ view.label }}</span>
            </button>

            <IconButton
                v-if="view.count > 0"
                :label="allLabel || t('All')"
                size="xs"
                variant="plain"
                :tooltip="false"
                class="ml-1"
                :class="skin.clear"
                @click.stop="controller.clear"
            >
                <Icon name="cape:solid:x-mark" />
            </IconButton>
            <span v-else class="ml-1 flex h-6 w-6 shrink-0 items-center justify-center" aria-hidden="true">
                <Icon name="cape:solid:chevron-down" class="h-4 w-4 transition-transform" :class="[skin.glyph ?? 'opacity-50', view.open ? 'rotate-180' : '']" />
            </span>
        </div>

        <Popover :anchor="triggerEl" :open="view.open" :width="view.menuWidth" @close="controller.close">
            <div class="cape-multi-select__list slim-scrollbar overflow-y-auto py-1" :style="{ maxHeight: `${menuHeight}px` }">
                <label
                    v-for="entry in view.entries"
                    :key="entry.value"
                    class="cape-multi-select__option flex cursor-pointer items-center gap-2 px-3 py-1.5 text-sm text-cape-neutral-700 transition-colors hover:bg-cape-neutral-50 dark:text-cape-neutral-200 dark:hover:bg-white/5"
                    :data-state="controller.isChosen(entry) ? 'checked' : undefined"
                >
                    <Checkbox :model-value="controller.isChosen(entry)" @update:model-value="controller.toggle(entry.value)" />
                    <!-- How an option shows in the list, beside its checkbox; `option` is the whole entry with everything it carries. -->
                    <slot name="option" :option="entry" :label="entry.label">
                        <span class="min-w-0 flex-1 truncate">{{ entry.label }}</span>
                    </slot>
                </label>

                <p v-if="view.entries.length === 0" class="cape-multi-select__empty px-3 py-2 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">
                    {{ emptyLabel || t('No match') }}
                </p>
            </div>

            <button
                v-if="view.count > 0"
                type="button"
                @click="controller.clear"
                class="cape-multi-select__clear-option flex w-full items-center justify-center border-t border-cape-neutral-100 px-3 py-2 text-xs font-medium text-cape-neutral-500 transition-colors hover:bg-cape-neutral-50 hover:text-cape-neutral-700 dark:border-white/10 dark:text-cape-neutral-400 dark:hover:bg-white/5 dark:hover:text-cape-neutral-200"
            >{{ allLabel || t('All') }}</button>
        </Popover>
    </div>
</template>
