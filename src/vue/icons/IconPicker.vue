<script setup>
import Icon from './Icon.vue';
import { computed, ref } from 'vue';
import IconButton from '../actions/IconButton.vue';
import OptionStrip from '../selects/OptionStrip.vue';
import Popover from '../overlays/Popover.vue';
import Skeleton from '../display/Skeleton.vue';
import TextField from '../forms/TextField.vue';
import Tooltip from '../overlays/Tooltip.vue';
import { createIconPicker } from '../../core/icons/iconPicker.js';
import { fieldClasses } from '../../core/styles/fieldStyles.js';
import { useController } from '../composables/useController.js';
import { useTheme } from '../context/theme.js';
import { useTranslator } from '../context/translator.js';

const { t } = useTranslator();

const props = defineProps({
    /** The chosen icon by name. Empty when none is chosen. */
    modelValue: { type: String, default: '' },
    /** The icon sets offered as tabs, each `{ value, label, icons }`. `icons` lists names the Icon component knows. For a large set use `load` instead of `icons`: a function that returns them once the set is shown, with `owns` to tell whether a name belongs to the set. */
    sets: { type: Array, required: true },
    /** Locks the picker; the icon can be neither changed nor removed. */
    disabled: { type: Boolean, default: false },
    /** How many icons stand in one row of the grid. */
    columns: { type: Number, default: 8 },
    /** Width of the panel in pixels. */
    width: { type: Number, default: 384 },
    /** Replaces single texts. Keys: placeholder, search, clear, empty. */
    labels: { type: Object, default: () => ({}) },
});

const emit = defineEmits([
    /** The name of the picked icon, or an empty string once removed. */
    'update:modelValue',
]);

const WORDS = computed(() => ({
    placeholder: t('Choose icon'),
    search: t('Search icons'),
    clear: t('Remove icon'),
    empty: t('No icons found'),
    ...props.labels,
}));

const field = useTheme('field');

const triggerClasses = computed(() => fieldClasses({
    size: field.size,
    base: field.base,
    sizes: field.sizes,
    extra: 'cape-icon-picker__trigger flex items-center gap-2',
}));

const anchor = ref(null);
const grid = ref(null);
const { controller, view } = useController(createIconPicker, { read: () => props, emit, elements: { grid: () => grid.value } });
</script>

<template>
    <div ref="anchor" class="cape-icon-picker flex items-center gap-1" :data-state="view.open ? 'open' : 'closed'" :data-disabled="disabled || undefined">
        <button type="button" :disabled="disabled" :class="triggerClasses" @click="controller.openPicker()">
            <template v-if="modelValue">
                <!-- Draws the chosen icon on the trigger before its label, without waiting for its set to load. -->
                <slot name="selected" :value="modelValue">
                    <component :is="view.selected.component ?? Icon" v-if="view.selected" :name="view.selected.component ? undefined : modelValue" class="h-5 w-5 shrink-0 text-cape-primary-500 dark:text-cape-primary-400" aria-hidden="true" />
                </slot>
                <span class="min-w-0 flex-1 truncate text-cape-neutral-900 dark:text-white">{{ view.selectedLabel }}</span>
            </template>
            <span v-else class="flex-1 text-cape-neutral-500 dark:text-cape-neutral-400">{{ WORDS.placeholder }}</span>
        </button>

        <IconButton v-if="modelValue && !disabled" size="sm" :label="WORDS.clear" @click="controller.clear">
            <Icon name="cape:solid:x-mark" />
        </IconButton>

        <Popover :anchor="anchor" :open="view.open" :width="width" @close="controller.close">
            <div class="cape-icon-picker__panel space-y-3 p-3">
                <div class="flex items-center gap-2">
                    <TextField :model-value="view.query" @update:model-value="controller.setQuery" class="flex-1" type="search" :placeholder="WORDS.search" />
                    <OptionStrip v-if="sets.length > 1" :model-value="view.activeSet" @update:model-value="controller.setActiveSet" variant="segmented" :options="view.setOptions" />
                </div>

                <div
                    ref="grid"
                    class="cape-icon-picker__grid slim-scrollbar relative grid max-h-64 gap-1 overflow-y-auto p-0.5 pr-2.5"
                    :style="{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }">
                    <template v-if="view.loading">
                        <Skeleton v-for="n in columns * 4" :key="n" height="2.25rem" />
                    </template>

                    <template v-else>
                        <Tooltip v-for="icon in view.visible" :key="icon.value" :text="icon.label">
                            <button
                                type="button"
                                :aria-label="icon.label"
                                :data-state="icon.value === modelValue ? 'selected' : undefined"
                                class="cape-icon-picker__option flex h-cape-control w-full items-center justify-center rounded-cape-control text-cape-neutral-600 transition-colors hover:bg-cape-neutral-100 hover:text-cape-neutral-900 dark:text-cape-neutral-300 dark:hover:bg-white/10 dark:hover:text-white"
                                :class="icon.value === modelValue ? 'bg-cape-primary-50 text-cape-primary-600 ring-1 ring-cape-primary-500 dark:bg-cape-primary-500/15 dark:text-cape-primary-300 dark:ring-cape-primary-400' : ''"
                                @click="controller.pick(icon.value)">
                                <component :is="icon.component ?? Icon" :name="icon.component ? undefined : icon.value" class="h-5 w-5" aria-hidden="true" />
                            </button>
                        </Tooltip>
                    </template>
                </div>

                <p v-if="!view.loading && !view.visible.length" class="cape-icon-picker__empty text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ WORDS.empty }}</p>
            </div>
        </Popover>
    </div>
</template>
