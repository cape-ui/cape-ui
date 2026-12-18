<script setup>
import Icon from '../icons/Icon.vue';
import { computed, ref, useAttrs } from 'vue';
import { leaveFormField, useFormFieldAttributes } from '../forms/formField.js';
import Button from '../actions/Button.vue';
import IconButton from '../actions/IconButton.vue';
import Popover from '../overlays/Popover.vue';
import { selectVariant } from '../../core/styles/selectVariants.js';
import { useHttpClient } from '../context/http.js';
import { useTheme } from '../context/theme.js';
import { useTranslator } from '../context/translator.js';
import { createTreeSelect } from '../../core/selects/treeSelect.js';
import { useController } from '../composables/useController.js';
import TextField from '../forms/TextField.vue';

const http = useHttpClient();

async function fetchOptions(url) {
    const { data } = await http.get(url);

    return data;
}

const { t } = useTranslator();

const props = defineProps({
    /** The `id` of the picked entry; `null` when nothing is picked. */
    modelValue: { type: [String, Number], default: null },
    /** The whole tree as a flat list in tree order: `{ id, name, path, depth, selectable }`. `path` is the full trail joined by `separator`; an entry that is not `selectable` is a heading. Leave unset to load the list from `optionsUrl`. */
    options: { type: Array, default: null },
    /** An address the list is loaded from on first opening, answering `{ data: [...] }` in the shape of `options`. Every picker with the same address shares one request. */
    optionsUrl: { type: String, default: '' },
    /** The full path of the current value, shown on the trigger before the list has loaded. */
    selectedPath: { type: String, default: '' },
    /** The sign that joins the levels of a `path`. */
    separator: { type: String, default: '»' },
    /** The width of the list in pixels. */
    width: { type: Number, default: 480 },
    /** The height the list may reach before it scrolls, as a CSS length. */
    listHeight: { type: String, default: '20rem' },
    /** How many entries the list shows at most, and how many matches a search keeps. */
    resultLimit: { type: Number, default: 200 },
    /** Locks the control and greys it out. */
    disabled: { type: Boolean, default: false },
    /** Shows a cross on the trigger that empties the choice. */
    clearable: { type: Boolean, default: false },
    /** Text on the trigger while nothing is picked; "Select…" when unset. */
    placeholder: { type: String, default: '' },
    /** The accessible name of the cross that empties the choice; "Clear" when unset. */
    clearLabel: { type: String, default: '' },
    /** Grey text in the search box of the list; "Search…" when unset. */
    searchPlaceholder: { type: String, default: '' },
    /** Shown beside the spinner while the list loads; "Loading…" when unset. */
    loadingLabel: { type: String, default: '' },
    /** Shown when the list could not be loaded; "Could not load" when unset. */
    errorLabel: { type: String, default: '' },
    /** The wording of the button that loads the list again after a failure; "Retry" when unset. */
    retryLabel: { type: String, default: '' },
    /** Shown in the list when the search matches nothing; "No match" when unset. */
    emptyLabel: { type: String, default: '' },
    /** A function that takes the number of entries that can be picked and returns the text for the footer, such as "12 categories". */
    countLabelFor: { type: Function, default: null },
    /** A short hint in the footer of the list, such as the keys that move through it. */
    hintLabel: { type: String, default: '' },
    /** Marks a wrong or missing choice in red. Inside a FormField with an error it is set without being passed. */
    invalid: { type: Boolean, default: false },
    /** `field` is a plain form control; `filter` takes the primary colour while a value is set. */
    variant: { type: String, default: 'field' },
    /** `sm`, `md` or `lg`, the heights of every field. The theme decides when unset. */
    size: { type: String, default: null },
});

const emit = defineEmits([
    /** The `id` of the picked entry, or `null` once the choice is cleared. */
    'update:modelValue',
    /** The list opened. */
    'open',
    /** The list closed. */
    'close',
]);

const trigger = ref(null);
const searchInput = ref(null);
const listEl = ref(null);

const { controller, view } = useController(createTreeSelect, {
    read: () => props,
    emit,
    request: fetchOptions,
    elements: { search: () => searchInput.value, list: () => listEl.value },
});

const selectTheme = useTheme('select');
const skin = computed(() => selectVariant(props.variant, 'field', selectTheme.variants));
const field = useTheme('field');
const fieldAttributes = useFormFieldAttributes(useAttrs());

leaveFormField();
const isInvalid = computed(() => props.invalid || Boolean(fieldAttributes.value['aria-invalid']));
const sizeName = computed(() => props.size ?? field.size ?? 'md');
const sizeClass = computed(() => field.sizes[sizeName.value] ?? field.sizes.md);

const cutNotice = computed(() => (view.value.cut
    ? t('Showing :shown of :total. Search to narrow.', view.value.cut)
    : ''));

const footer = computed(() => [
    props.countLabelFor ? props.countLabelFor(view.value.selectableCount) : '',
    props.hintLabel,
    cutNotice.value,
].filter(Boolean).join(' · '));

defineExpose({ show: controller.show, close: controller.close, loadOptions: controller.loadOptions, refresh: controller.refresh });
</script>

<template>
    <div class="cape-tree-select tree-select" :data-state="view.state" :data-disabled="disabled || undefined">
        <div ref="trigger" class="relative">
            <!-- Replaces the whole field, such as a row that writes the path out itself; call `open` to show the list. -->
            <slot name="trigger" :open="controller.show" :path="view.path" :segments="view.segments" :picked="view.picked">
                <div
                    :class="['cape-tree-select__trigger', skin.base, sizeClass, view.hasValue ? skin.on : skin.off, isInvalid ? field.invalid ?? '' : '', disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer']"
                    :data-variant="variant"
                    :data-size="sizeName"
                    @click.stop="controller.toggle()"
                >
                    <button
                        type="button"
                        :id="$attrs.id ? undefined : fieldAttributes.id"
                        :aria-describedby="fieldAttributes['aria-describedby']"
                        :aria-invalid="isInvalid || undefined"
                        :disabled="disabled"
                        :aria-expanded="view.open"
                        class="flex min-w-0 flex-1 items-center gap-1 text-left focus:outline-none disabled:cursor-not-allowed"
                    >
                        <span v-if="view.segments.length" class="flex min-w-0 flex-1 items-center gap-x-1 overflow-hidden">
                            <span v-if="view.segments.length > 1" class="flex min-w-0 shrink items-center gap-x-1 overflow-hidden opacity-70">
                                <template v-for="(segment, i) in view.segments.slice(0, -1)" :key="i">
                                    <span class="truncate">{{ segment }}</span>
                                    <Icon name="cape:outline:chevron-right" class="h-3 w-3 shrink-0 opacity-60" stroke-width="1.75" />
                                </template>
                            </span>

                            <span class="max-w-full shrink-0 truncate">{{ view.segments[view.segments.length - 1] }}</span>
                        </span>
                        <span v-else class="min-w-0 flex-1 truncate">{{ placeholder || t('Select…') }}</span>
                    </button>

                    <IconButton
                        v-if="clearable && view.hasValue && !disabled"
                        :label="clearLabel || t('Clear')"
                        size="xs"
                        variant="plain"
                        :tooltip="false"
                        class="cape-tree-select__clear ml-1"
                        :class="skin.clear"
                        @click.stop="controller.clear()"
                    >
                        <Icon name="cape:solid:x-mark" />
                    </IconButton>
                    <span v-else class="ml-1 flex h-6 w-6 shrink-0 items-center justify-center" aria-hidden="true">
                        <Icon name="cape:solid:chevron-down" class="h-4 w-4 transition-transform" :class="[skin.glyph ?? 'opacity-50', view.open ? 'rotate-180' : '']" />
                    </span>
                </div>
            </slot>
        </div>

        <Popover :anchor="trigger" :open="view.open" :width="width" @close="controller.close()">
            <div class="cape-tree-select__menu">
                <div class="cape-tree-select__search border-b border-cape-neutral-100 p-2 dark:border-white/10">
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

                <ul ref="listEl" class="cape-tree-select__list slim-scrollbar overflow-y-auto py-1" :style="{ maxHeight: `var(--picker-list-h, ${listHeight})` }" role="listbox">
                    <li v-if="view.loading" class="flex items-center justify-center gap-2 py-8 text-sm text-cape-neutral-500 dark:text-cape-neutral-400">
                        <Icon name="cape:outline:spinner" class="h-4 w-4 animate-spin" />
                        {{ loadingLabel || t('Loading…') }}
                    </li>

                    <li v-else-if="view.failed" class="flex items-center justify-center gap-3 py-8 text-sm">
                        <span class="text-cape-danger-600 dark:text-cape-danger-400">{{ errorLabel || t('Could not load') }}</span>
                        <Button variant="outlined" size="xs" @click="controller.loadOptions()">{{ retryLabel || t('Retry') }}</Button>
                    </li>

                    <template v-else>
                        <li
                            v-for="(option, i) in view.options"
                            :key="option.id"
                            role="option"
                            :aria-selected="controller.isSelected(option)"
                            :data-highlighted="i === view.highlighted"
                        >
                            <div
                                v-if="!option.selectable"
                                class="cape-tree-select__heading truncate py-1 pr-3 text-[11px] font-semibold uppercase tracking-wide text-cape-neutral-500 dark:text-cape-neutral-400"
                                :style="controller.indent(option)"
                            >{{ option.name }}</div>

                            <button
                                v-else
                                type="button"
                                @click="controller.pick(option)"
                                @mouseenter="controller.highlight(i)"
                                :data-state="controller.isSelected(option) ? 'selected' : undefined"
                                class="cape-tree-select__option flex w-full items-center justify-between gap-2 py-1 pr-3 text-left"
                                :class="i === view.highlighted ? 'bg-cape-neutral-50 dark:bg-white/5' : ''"
                                :style="controller.indent(option)"
                            >
                                <span class="min-w-0">
                                    <span
                                        class="block truncate text-sm leading-tight"
                                        :class="controller.isSelected(option)
                                            ? 'font-semibold text-cape-primary-700 dark:text-cape-primary-300'
                                            : 'text-cape-neutral-700 dark:text-cape-neutral-200'"
                                    >{{ option.name }}</span>
                                </span>

                                <Icon name="cape:solid:check-mark" v-if="controller.isSelected(option)" class="h-4 w-4 shrink-0 text-cape-primary-600 dark:text-cape-primary-400" />
                            </button>
                        </li>

                        <li v-if="!view.options.length" class="py-8 text-center text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ emptyLabel || t('No match') }}</li>
                    </template>
                </ul>

                <div v-if="footer" class="cape-tree-select__footer border-t border-cape-neutral-100 px-3 py-1.5 text-[11px] text-cape-neutral-500 dark:text-cape-neutral-400 dark:border-white/10">
                    {{ footer }}
                </div>
            </div>
        </Popover>
    </div>
</template>
