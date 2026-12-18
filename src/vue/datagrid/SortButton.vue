<script setup>
import { computed } from 'vue';
import Icon from '../icons/Icon.vue';
import Tooltip from '../overlays/Tooltip.vue';

const props = defineProps({
    /** The name of the column this button sorts by, sent with `sort`. */
    field: { type: String, required: true },
    /** The column heading. With `icon` or `short` it moves into the tooltip. */
    label: { type: String, required: true },
    /** An icon name shown in place of the label, for narrow columns. */
    icon: { type: String, default: '' },
    /** An abbreviation shown in place of the label, for narrow columns. `icon` wins when both are set. */
    short: { type: String, default: '' },
    /** The field the table is sorted by right now. The button is highlighted when it is its own. */
    sort: { type: String, default: '' },
    /** The current direction, `asc` or `desc`; it turns the arrow. */
    dir: { type: String, default: 'desc' },
});

const emit = defineEmits([
    /** The button was clicked. Carries its `field`; flipping the direction is the caller's. */
    'sort',
]);

const active = computed(() => props.sort === props.field);
</script>

<template>
    <Tooltip :text="icon || short ? label : ''">
        <button
            type="button"
            @click="emit('sort', field)"
            :aria-label="icon || short ? label : undefined"
            class="cape-sort-button datagrid-sort-button touch-target inline-flex items-center gap-1 uppercase tracking-wide transition-colors hover:text-cape-neutral-700 dark:hover:text-cape-neutral-200"
            :class="active ? 'text-cape-primary-600 dark:text-cape-primary-400' : ''"
        >
            <Icon v-if="icon" :name="icon" class="h-4 w-4" />
            <template v-else-if="short">{{ short }}</template>
            <template v-else>{{ label }}</template>
            <Icon name="cape:solid:arrow-down" class="h-3 w-3 transition-transform" :class="[active ? 'opacity-100' : 'opacity-30', active && dir === 'asc' ? 'rotate-180' : '']" />
        </button>
    </Tooltip>
</template>
