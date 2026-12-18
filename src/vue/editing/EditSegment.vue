<script setup>
import { ref } from 'vue';
import { createEditSegment } from '../../core/editing/editSegment.js';
import { useController } from '../composables/useController.js';
import FieldCaption from '../forms/FieldCaption.vue';
import Popover from '../overlays/Popover.vue';
import FieldSegment from './FieldSegment.vue';
import InlineEdit from './InlineEdit.vue';

const props = defineProps({
    /** The small caption above the value; it also heads the editor. */
    label: { type: String, required: true },
    /** The current value; an object with one entry per part when `parts` is set. `null` shows a dash and "Set". */
    value: { type: [Number, String, Object], default: null },
    /** The text the segment shows instead of the raw value, such as a formatted number. */
    display: { type: String, default: '' },
    /** Allowed: text | textarea | integer | decimal. Numbers refuse anything that is not 0 or more. */
    type: { type: String, default: 'integer' },
    /** Several inputs for one value, as in InlineEdit: `{ key, label?, placeholder?, width? }` rows. `save` then carries an object keyed by `key`. */
    parts: { type: Array, default: null },
    /** A sign between the inputs of `parts`, such as "×". */
    separator: { type: String, default: '' },
    /** A short unit after the input: "kg", "cm". */
    suffix: { type: String, default: '' },
    /** Locks the editor and shows a spinner while the value is being written. When it ends without an `error`, the editor closes. */
    saving: { type: Boolean, default: false },
    /** A message shown in the editor when the write failed; the editor stays open and closing it brings the value back. One that arrives after the editor was closed stands in place of the value until it is closed. */
    error: { type: String, default: '' },
});

const emit = defineEmits([
    /** A changed value was confirmed in the editor; not for an unchanged one. Carries the new value, with `parts` an object keyed by `key`; report back through `saving` and `error`. */
    'save',
    /** The message of a failed write was closed, with its cross or by leaving the editor. The value from before shows; clear `error`. */
    'cancel',
]);

const trigger = ref(null);
const editor = ref(null);

const { controller, view } = useController(createEditSegment, { read: () => props, emit, elements: { trigger: () => trigger.value, editor: () => editor.value } });
</script>

<template>
    <div ref="trigger" class="cape-edit-segment" :data-state="view.open ? 'open' : 'closed'" @click.stop="controller.toggle()">
        <FieldSegment
            :label="label"
            :value="value === null ? null : (display || value)"
            :saving="saving"
            :error="view.open ? '' : view.error"
            interactive
            :expanded="view.open"
            affordance="edit"
            @cancel="controller.dismiss()"
        />

        <Popover :anchor="trigger" :open="view.open" :width="260" @close="controller.close">
            <div ref="editor" class="cape-edit-segment__editor p-3">
                <p class="mb-2"><FieldCaption>{{ label }}</FieldCaption></p>

                <InlineEdit
                    :key="String(view.open)"
                    :value="value"
                    :type="type"
                    v-bind="parts ? { parts, separator } : {}"
                    :suffix="suffix"
                    :label="label"
                    :saving="saving"
                    :error="view.error"
                    auto-start
                    @save="controller.save"
                    @cancel="controller.close"
                />
            </div>
        </Popover>
    </div>
</template>
