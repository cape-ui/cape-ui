<script setup>
import Icon from '../icons/Icon.vue';
import { computed, ref, useAttrs } from 'vue';
import IconButton from '../actions/IconButton.vue';
import Popover from '../overlays/Popover.vue';
import { selectVariant } from '../../core/styles/selectVariants.js';
import { useTheme } from '../context/theme.js';
import { createCombobox } from '../../core/selects/combobox.js';
import { useController } from '../composables/useController.js';
import { useTranslator } from '../context/translator.js';
import TextField from '../forms/TextField.vue';
import { leaveFormField, useFormFieldAttributes } from '../forms/formField.js';

const props = defineProps({
    /** The value of the picked option. Unset, an empty string, `null` and `emptyValue` all count as nothing picked. */
    modelValue: { type: [String, Number, null], default: undefined },
    /** `{ value, label, depth?, disabled? }` — a `disabled` entry is a heading: shown, searched past, never picked. */
    options: { type: [Object, Array], default: () => ({}) },
    /** Text on the trigger while nothing is picked; "Select…" when unset. */
    placeholder: { type: String, default: '' },
    /** Grey text in the search box of the list; "Search…" when unset. */
    searchPlaceholder: { type: String, default: '' },
    /** The wording of the row that resets the choice, and the accessible name of the cross on the trigger; "All" when unset. */
    allLabel: { type: String, default: '' },
    /** Shown in the list when the search matches nothing; "No match" when unset. */
    emptyLabel: { type: String, default: '' },
    /** The value that stands for nothing picked: emitted when the choice is cleared, and shown as empty. Set it to `null` when an option of your own has the value `0`. */
    emptyValue: { type: [String, Number, null], default: 0 },
    /** Lets the search match the values of the options as well as their labels, for codes and numbers people type out. */
    searchValues: { type: Boolean, default: false },
    /** Off turns the list into a plain picker: no search box, the keyboard works on the list itself. */
    searchable: { type: Boolean, default: true },
    /** Locks the control and greys it out. */
    disabled: { type: Boolean, default: false },
    /** Marks a wrong or missing choice in red. Inside a FormField with an error it is set without being passed. */
    invalid: { type: Boolean, default: false },
    /** A function that takes the typed text and returns matching options, as a list or a promise of one. Set, the server does the searching while typing; `options` is what the list shows before anything is typed. */
    fetchOptions: { type: Function, default: null },
    /** Milliseconds to wait after the last keystroke before `fetchOptions` is called. */
    fetchDelay: { type: Number, default: 150 },
    /** Shown beside the spinner while `fetchOptions` runs; "Loading…" when unset. */
    loadingLabel: { type: String, default: '' },
    /** The label of the current value where the list does not contain it yet, as with options fetched from a server. */
    selectedLabel: { type: String, default: '' },
    /** `sm`, `md` or `lg`, the heights of every field. The theme decides when unset. */
    size: { type: String, default: null },
    /** The accessible name of the trigger where no visible label stands beside it. */
    ariaLabel: { type: String, default: '' },
    /** `field` is a plain form control; `filter` takes the primary colour while a value is set. */
    variant: { type: String, default: 'field' },
    /** `'trigger'` matches the trigger and follows it; a number fixes the width. */
    menuWidth: { type: [Number, String], default: 'trigger' },
    /** The least width of the list in pixels while `menuWidth` is `'trigger'`. Unset, a `filter` keeps 288 and a `field` follows its trigger. */
    menuMinWidth: { type: Number, default: null },
    /** The height in pixels the list may reach before it scrolls. */
    menuHeight: { type: Number, default: 240 },
    /** How many entries a list may show at once; zero or less shows all of them. */
    maxOptions: { type: Number, default: 60 },
    /** The row that resets the choice — redundant where the trigger already carries a clear. */
    clearOption: { type: Boolean, default: true },
    /** The cross on the trigger. A field that must hold a value turns it off, as TreeSelect does. */
    clearable: { type: Boolean, default: true },
    /**
     * In a list whose entries carry a `depth`, a match keeps the entries it sits under, so
     * searching narrows the tree instead of flattening it.
     */
    keepAncestors: { type: Boolean, default: false },
});

const emit = defineEmits([
    /** The value of the picked option, or `emptyValue` once the choice is cleared. */
    'update:modelValue',
]);

const { t } = useTranslator();

const searchInput = ref(null);
const listEl = ref(null);
const triggerEl = ref(null);

const { controller, view } = useController(createCombobox, {
    read: () => props,
    emit,
    elements: { trigger: () => triggerEl.value, list: () => listEl.value, search: () => searchInput.value },
});

const selectTheme = useTheme('select');
const field = useTheme('field');
const attrs = useAttrs();
const fieldAttributes = useFormFieldAttributes(attrs);

leaveFormField();

const isInvalid = computed(() => props.invalid || Boolean(fieldAttributes.value['aria-invalid']));

const skin = computed(() => selectVariant(props.variant, 'field', selectTheme.variants));
const sizeName = computed(() => props.size ?? field.size ?? 'md');
const sizeClass = computed(() => field.sizes[sizeName.value] ?? field.sizes.md);

// A theme's own variant table without a `label` keeps the cap every trigger had before.
const labelClass = computed(() => skin.value.label ?? 'max-w-[12rem] truncate');

</script>

<template>
    <div class="cape-combobox relative" :data-variant="variant" :data-size="sizeName" :data-state="view.state" :data-disabled="disabled || undefined">
        <!--
            The whole surface opens the list, not just the words on it: the padding of a wide
            trigger is a large part of what a pointer aims at. The button inside stays the
            control a keyboard reaches, and its click arrives here just the same.
        -->
        <div
            ref="triggerEl"
            @click="controller.toggle"
            :class="['cape-combobox__trigger', skin.base, sizeClass, view.hasValue ? skin.on : skin.off, isInvalid ? field.invalid ?? '' : '', disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer']"
        >
            <button
                type="button"
                role="combobox"
                :id="attrs.id ? undefined : fieldAttributes.id"
                :aria-describedby="fieldAttributes['aria-describedby']"
                :aria-invalid="isInvalid || undefined"
                :aria-label="ariaLabel || undefined"
                :disabled="disabled"
                :aria-expanded="view.open"
                class="flex min-w-0 flex-1 items-center text-left focus:outline-none disabled:cursor-not-allowed"
            >
                <template v-if="view.hasValue">
                    <!-- How the picked option shows on the closed trigger; wins over `option` there. -->
                    <slot v-if="$slots.selected" name="selected" :key-value="modelValue" :label="view.selectedName" :option="view.selectedOption" />
                    <!-- How an option shows in the list, and the picked one on the trigger unless `selected` is set. -->
                    <slot v-else name="option" :key-value="modelValue" :label="view.selectedName" :option="view.selectedOption">
                        <span :class="labelClass">{{ view.selectedName }}</span>
                    </slot>
                </template>
                <span v-else :class="labelClass">{{ placeholder || t('Select…') }}</span>
            </button>
            <IconButton
                v-if="clearable && view.hasValue && !disabled"
                :label="allLabel || t('All')"
                size="xs"
                variant="plain"
                :tooltip="false"
                :disabled="disabled"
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

        <Popover :anchor="triggerEl" :open="view.open" :width="view.menuWidth" :margin="8" @close="controller.close">
        <div class="cape-combobox__menu" :data-variant="variant">
            <div v-if="searchable" class="cape-combobox__search border-b border-cape-neutral-100 p-2 dark:border-white/10">
                <TextField
                    ref="searchInput"
                    :model-value="view.query"
                    @update:model-value="controller.setQuery"
                    type="search"
                    icon="cape:solid:search"
                    :placeholder="searchPlaceholder || t('Search…')"
                    @keydown="controller.keydown"
                />
            </div>
            <ul
                ref="listEl"
                role="listbox"
                :tabindex="searchable ? undefined : -1"
                class="cape-combobox__list overflow-y-auto py-1 focus:outline-none"
                :style="{ maxHeight: `${menuHeight}px` }"
                @keydown="searchable ? null : controller.keydown($event)"
            >
                <li v-if="view.loading" class="cape-combobox__loading flex items-center justify-center gap-2 py-6 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">
                    <Icon name="cape:outline:spinner-ring" class="h-4 w-4 animate-spin" />
                    {{ loadingLabel || t('Loading…') }}
                </li>
                <template v-else>
                <li v-if="view.hasValue && clearOption">
                    <button type="button" @click="controller.clear" class="cape-combobox__clear-option flex w-full items-center px-3 py-1.5 text-left text-sm text-cape-primary-700 hover:bg-cape-neutral-50 dark:text-cape-primary-300 dark:hover:bg-white/5">
                        {{ allLabel || t('All') }}
                    </button>
                </li>
                <li v-for="(option, i) in view.options" :key="option.value" :data-index="i" role="option" :aria-selected="controller.isSelected(option)">
                    <button
                        type="button"
                        :disabled="option.disabled"
                        :data-state="controller.optionState(option, i)"
                        @click="controller.select(option.value)"
                        @mouseenter="option.disabled ? null : controller.highlight(i)"
                        class="cape-combobox__option flex w-full items-center justify-between gap-2 px-3 py-1.5 text-left text-sm"
                        :style="controller.indent(option)"
                        :class="[
                            i === view.highlighted && !option.disabled ? 'bg-cape-neutral-50 dark:bg-white/5' : '',
                            option.disabled ? 'text-cape-neutral-500 dark:text-cape-neutral-400' : '',
                            controller.isSelected(option) ? 'font-semibold text-cape-primary-700 dark:text-cape-primary-300' : (option.disabled ? '' : 'text-cape-neutral-700 dark:text-cape-neutral-200'),
                        ]"
                    >
                        <slot name="option" :key-value="option.value" :label="option.label" :option="option">
                            <span class="truncate">{{ option.label }}</span>
                        </slot>
                        <Icon name="cape:solid:check-mark" v-if="controller.isSelected(option)" class="h-4 w-4 shrink-0 text-cape-primary-600 dark:text-cape-primary-400" />
                    </button>
                </li>
                <li v-if="!view.options.length" class="cape-combobox__empty py-6 text-center text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ emptyLabel || t('No match') }}</li>
                </template>
            </ul>
        </div>
        </Popover>
    </div>
</template>
