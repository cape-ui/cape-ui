<script setup>
import Icon from '../icons/Icon.vue';
import { computed, ref, useAttrs } from 'vue';
import { leaveFormField, useFormFieldAttributes } from '../forms/formField.js';
import Checkbox from '../forms/Checkbox.vue';
import IconButton from '../actions/IconButton.vue';
import Popover from '../overlays/Popover.vue';
import { selectVariant } from '../../core/styles/selectVariants.js';
import { useTheme } from '../context/theme.js';
import { createMultiCombobox } from '../../core/selects/multiCombobox.js';
import { useController } from '../composables/useController.js';
import { useTranslator } from '../context/translator.js';
import TextField from '../forms/TextField.vue';

/**
 * Several answers from a searchable list — the Combobox's search, ranking, tree and server
 * fetching, with the MultiSelect's checkboxes and a trigger that names the first few picks.
 * The list stays open while picking; a click beside it or Escape closes it.
 */
const props = defineProps({
    /**
     * The values of the ticked options.
     *
     * @type {Array<string|number>}
     */
    modelValue: { type: Array, default: () => [] },
    /** `{ value: label }`, or `{ value, label, depth?, disabled? }[]` — a `disabled` entry is a heading: shown, searched past, never picked. */
    options: { type: [Object, Array], default: () => ({}) },
    /** Text on the trigger while nothing is picked; "Select…" when unset. */
    placeholder: { type: String, default: '' },
    /** Grey text in the search box of the list; "Search…" when unset. */
    searchPlaceholder: { type: String, default: '' },
    /** Names the state of having picked nothing, and labels the control that returns to it; "All" when unset. */
    allLabel: { type: String, default: '' },
    /** Shown in the list when the search matches nothing; "No match" when unset. */
    emptyLabel: { type: String, default: '' },
    /** Shown beside the spinner while `fetchOptions` runs; "Loading…" when unset. */
    loadingLabel: { type: String, default: '' },
    /** Lets the search match the values of the options as well as their labels, for codes and numbers people type out. */
    searchValues: { type: Boolean, default: false },
    /** A function that takes the typed text and returns matching options, as a list or a promise of one. Set, the server does the searching while typing; `options` is what the list shows before anything is typed. */
    fetchOptions: { type: Function, default: null },
    /** Milliseconds to wait after the last keystroke before `fetchOptions` is called. */
    fetchDelay: { type: Number, default: 150 },
    /** How many entries a list may show at once; zero or less shows all of them. */
    maxOptions: { type: Number, default: 60 },
    /** In a list whose entries carry a `depth`, a match keeps the entries it sits under. */
    keepAncestors: { type: Boolean, default: false },
    /** The row under the list that lets go of every pick — redundant where the trigger already carries a clear. */
    clearOption: { type: Boolean, default: true },
    /** How many picks the trigger names before it trails off. */
    previewLimit: { type: Number, default: 3 },
    /** How long a single name may get in the trigger; the list itself keeps the full wording. */
    previewChars: { type: Number, default: 14 },
    /** Marks a wrong or missing choice in red. Inside a FormField with an error it is set without being passed. */
    invalid: { type: Boolean, default: false },
    /** `field` is a plain form control; `filter` takes the primary colour while something is picked. */
    variant: { type: String, default: 'field' },
    /** `sm`, `md` or `lg`, the heights of every field. The theme decides when unset. */
    size: { type: String, default: null },
    /** `'trigger'` matches the trigger and follows it; `'content'` lets the list take the width of its entries; a number fixes the width in pixels. */
    menuWidth: { type: [Number, String], default: 'trigger' },
    /** The least width of the list in pixels while `menuWidth` is `'trigger'`. Unset, a `filter` keeps 288 and a `field` follows its trigger. */
    menuMinWidth: { type: Number, default: null },
    /** The height in pixels the list may reach before it scrolls. */
    menuHeight: { type: Number, default: 240 },
});

const emit = defineEmits([
    /** The values of every ticked option, in the order they were ticked; an empty array once all are let go. */
    'update:modelValue',
    /** The list opened. */
    'open',
    /** The list closed. */
    'close',
]);

const { t } = useTranslator();

const triggerEl = ref(null);
const searchInput = ref(null);
const listEl = ref(null);

const { controller, view } = useController(createMultiCombobox, {
    read: () => props,
    emit,
    elements: { trigger: () => triggerEl.value, list: () => listEl.value, search: () => searchInput.value },
});

const selectTheme = useTheme('select');
const skin = computed(() => selectVariant(props.variant, 'field', selectTheme.variants));
const field = useTheme('field');
const fieldAttributes = useFormFieldAttributes(useAttrs());

leaveFormField();
const isInvalid = computed(() => props.invalid || Boolean(fieldAttributes.value['aria-invalid']));
const sizeName = computed(() => props.size ?? field.size ?? 'md');
const sizeClass = computed(() => field.sizes[sizeName.value] ?? field.sizes.md);

const preview = computed(() => (view.value.count === 0 ? props.placeholder || t('Select…') : view.value.preview));

defineExpose({ show: controller.show, close: controller.close });
</script>

<template>
    <div class="cape-multi-combobox relative" :data-variant="variant" :data-size="sizeName" :data-state="view.state" :data-count="view.count">
        <!--
            The whole surface opens the list, not just the words on it. The button inside stays
            the control a keyboard reaches, and its click arrives here just the same.
        -->
        <div
            ref="triggerEl"
            @click="controller.toggleOpen"
            :class="['cape-multi-combobox__trigger', skin.base, sizeClass, 'cursor-pointer', view.count > 0 ? skin.on : skin.off, isInvalid ? field.invalid ?? '' : '']"
        >
            <button
                type="button"
                :id="$attrs.id ? undefined : fieldAttributes.id"
                :aria-describedby="fieldAttributes['aria-describedby']"
                :aria-invalid="isInvalid || undefined"
                role="combobox"
                aria-haspopup="listbox"
                :aria-expanded="view.open"
                class="flex min-w-0 flex-1 items-center text-left focus:outline-none"
            >
                <!-- What the trigger shows while something is ticked, in place of the names of the first few picks. -->
                <slot v-if="view.count > 0 && $slots.selected" name="selected" :values="view.values" :labels="view.labels" :count="view.count" />
                <span v-else class="max-w-[18rem] truncate">{{ preview }}</span>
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
            <div class="cape-multi-combobox__search border-b border-cape-neutral-100 p-2 dark:border-white/10">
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

            <ul ref="listEl" role="listbox" aria-multiselectable="true" class="cape-multi-combobox__list slim-scrollbar overflow-y-auto py-1" :style="{ maxHeight: `${menuHeight}px` }">
                <li v-if="view.loading" class="cape-multi-combobox__loading flex items-center justify-center gap-2 py-6 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">
                    <Icon name="cape:outline:spinner-ring" class="h-4 w-4 animate-spin" />
                    {{ loadingLabel || t('Loading…') }}
                </li>
                <template v-else>
                    <li
                        v-for="(option, i) in view.options"
                        :key="option.value"
                        :data-index="i"
                        role="option"
                        :aria-selected="controller.isChecked(option)"
                        :aria-disabled="option.disabled || undefined"
                    >
                        <p
                            v-if="option.disabled"
                            class="cape-multi-combobox__heading px-3 py-1.5 text-sm text-cape-neutral-500 dark:text-cape-neutral-400"
                            :style="controller.indent(option)"
                        >
                            <!-- How an option shows in the list, beside its checkbox; headings use it too. -->
                            <slot name="option" :key-value="option.value" :label="option.label" :option="option" :checked="false">
                                <span class="truncate">{{ option.label }}</span>
                            </slot>
                        </p>
                        <label
                            v-else
                            class="cape-multi-combobox__option flex cursor-pointer items-center gap-2 px-3 py-1.5 text-sm transition-colors"
                            :data-state="controller.optionState(option, i)"
                            :class="[
                                i === view.highlighted ? 'bg-cape-neutral-50 dark:bg-white/5' : 'hover:bg-cape-neutral-50 dark:hover:bg-white/5',
                                controller.isChecked(option) ? 'font-medium text-cape-primary-700 dark:text-cape-primary-300' : 'text-cape-neutral-700 dark:text-cape-neutral-200',
                            ]"
                            :style="controller.indent(option)"
                            @mouseenter="controller.highlight(i)"
                        >
                            <Checkbox :model-value="controller.isChecked(option)" @update:model-value="controller.toggleOption(option)" />
                            <slot name="option" :key-value="option.value" :label="option.label" :option="option" :checked="controller.isChecked(option)">
                                <span class="min-w-0 flex-1 truncate">{{ option.label }}</span>
                            </slot>
                        </label>
                    </li>
                    <li v-if="!view.options.length" class="cape-multi-combobox__empty py-6 text-center text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ emptyLabel || t('No match') }}</li>
                </template>
            </ul>

            <button
                v-if="view.count > 0 && clearOption"
                type="button"
                @click="controller.clear"
                class="cape-multi-combobox__clear-option flex w-full items-center justify-center border-t border-cape-neutral-100 px-3 py-2 text-xs font-medium text-cape-neutral-500 transition-colors hover:bg-cape-neutral-50 hover:text-cape-neutral-700 dark:border-white/10 dark:text-cape-neutral-400 dark:hover:bg-white/5 dark:hover:text-cape-neutral-200"
            >{{ allLabel || t('All') }}</button>
        </Popover>
    </div>
</template>
