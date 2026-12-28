<script setup>
import Icon from '../icons/Icon.vue';
import { computed, ref, useAttrs } from 'vue';
import { createFileField, formatBytes } from '../../core/forms/fileField.js';
import { useController } from '../composables/useController.js';
import { useFormFieldAttributes } from './formField.js';
import { useTheme } from '../context/theme.js';
import { useTranslator } from '../context/translator.js';

defineOptions({ inheritAttrs: false });

const props = defineProps({
    /** File (single) or FileList (multiple). Reset to null to clear. */
    modelValue: { type: [Object, null], default: null },
    /** Native `accept` pattern — mime types or file extensions. */
    accept: { type: String, default: '' },
    /** Lets several files be chosen at once; the value is then a FileList. */
    multiple: { type: Boolean, default: false },
    /** Locks the field and greys it out. */
    disabled: { type: Boolean, default: false },
    /** Tells the browser and screen readers that a file must be chosen. */
    required: { type: Boolean, default: false },
    /** The wording in the drop zone, in place of the built-in one. */
    label: { type: String, default: '' },
    /** Optional caption below the label ("Max 10 MB" …). */
    hint: { type: String, default: '' },
});

const emit = defineEmits([
    /** The chosen `File`, a `FileList` with `multiple`, or `null` once every file is removed. */
    'update:modelValue',
    /** Files were chosen, dropped or removed, right after the new value was told. Carries the same value. */
    'change',
]);

const inputRef = ref(null);

const { controller, view } = useController(createFileField, { read: () => props, emit, elements: { input: () => inputRef.value } });

const field = useTheme('field');
const { t } = useTranslator();
const fieldAttributes = useFormFieldAttributes(useAttrs());

const zones = useTheme('fileField').zones;

const displayedLabel = computed(() => {
    if (props.label) return props.label;
    if (props.accept?.toLowerCase()?.includes('pdf')) return t('Click to upload a PDF or drop it here');
    return t('Click to upload a file or drop it here');
});

const zoneClasses = computed(() =>
    [
        'group relative flex w-full flex-col items-center justify-center gap-1 border-2 border-dashed px-4 py-6 text-center transition-colors',
        view.value.dragging ? zones.dragging : zones.idle,
        props.disabled ? 'cursor-not-allowed opacity-60' : '',
        fieldAttributes.value['aria-invalid'] ? field.invalid ?? '' : '',
        'rounded-cape-control',
    ]
        .filter(Boolean)
        .join(' '),
);
</script>

<template>
    <div class="cape-file-field file-field" :class="$attrs.class" :shape="$attrs.shape" :data-state="view.state" :data-disabled="disabled || undefined">
        <button
            v-if="multiple || view.files.length === 0"
            type="button"
            class="cape-file-field__zone"
            :class="zoneClasses"
            :aria-disabled="disabled"
            @click="controller.openPicker"
            @dragover="controller.dragOver"
            @dragleave="controller.dragLeave"
            @drop.prevent="controller.drop"
        >
            <Icon name="cape:outline:upload" class="h-6 w-6 text-cape-neutral-400 group-hover:text-cape-primary-500 dark:group-hover:text-cape-primary-400" />
            <p class="text-sm font-medium text-cape-neutral-700 group-hover:text-cape-primary-700 dark:text-cape-neutral-300 dark:group-hover:text-cape-primary-300">
                {{ displayedLabel }}
            </p>
            <p v-if="hint" class="text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ hint }}</p>
        </button>

        <input
            ref="inputRef"
            type="file"
            class="sr-only"
            :accept="accept || undefined"
            :multiple="multiple"
            :disabled="disabled"
            :required="required"
            v-bind="fieldAttributes"
            @change="controller.select"
        />

        <ul v-if="view.files.length" class="cape-file-field__list space-y-1" :class="{ 'mt-2': multiple || view.files.length > 1 }">
            <li
                v-for="(file, i) in view.files"
                :key="i"
                class="cape-file-field__file flex items-center gap-2 rounded-cape-control bg-cape-neutral-50 px-3 py-2 text-xs dark:bg-cape-neutral-900"
            >
                <Icon name="cape:outline:document-check" class="h-4 w-4 shrink-0 text-cape-primary-600 dark:text-cape-primary-400" />
                <span class="min-w-0 flex-1 truncate font-medium text-cape-neutral-700 dark:text-cape-neutral-200">{{ file.name }}</span>
                <span class="shrink-0 tabular-nums text-cape-neutral-500 dark:text-cape-neutral-400">{{ formatBytes(file.size) }}</span>
                <button
                    type="button"
                    class="cape-file-field__remove shrink-0 rounded-full p-1 text-cape-neutral-400 transition-colors hover:bg-cape-danger-100 hover:text-cape-danger-600 dark:hover:bg-cape-danger-500/15 dark:hover:text-cape-danger-300"
                    :aria-label="t('Remove :name', { name: file.name })"
                    @click="(e) => controller.removeAt(i, e)"
                >
                    <Icon name="cape:solid:x-mark" class="h-3.5 w-3.5" />
                </button>
            </li>
        </ul>
    </div>
</template>
