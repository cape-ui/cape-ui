<script setup>
import Icon from '../icons/Icon.vue';
import { computed } from 'vue';
import FieldCaption from '../forms/FieldCaption.vue';
import IconButton from '../actions/IconButton.vue';
import Button from '../actions/Button.vue';
import Menu from '../overlays/Menu.vue';
import MenuItem from '../overlays/MenuItem.vue';
import { shownColumnCount, toggledColumnKeys } from '../../core/datagrid/columns.js';
import { useTranslator } from '../context/translator.js';

const props = defineProps({
    /**
     * Every column there is, in the order of the list. A `locked` one cannot be hidden.
     *
     * @type {Array<{ key: string, label: string, locked?: boolean }>}
     */
    columns: { type: Array, required: true },
    /**
     * The keys of the columns shown right now.
     *
     * @type {Array<string>}
     */
    visible: { type: Array, required: true },
    /** The accessible name of the button and the heading of its list. "Columns" when unset. */
    label: { type: String, default: '' },
    /** The text of the reset button. "Reset columns" when unset. */
    resetLabel: { type: String, default: '' },
    /** Tells the picker that the columns differ from the default: a badge with the number of shown columns appears on the button and the reset button in the list. */
    changed: { type: Boolean, default: false },
});

const emit = defineEmits([
    /** A column was switched on or off; not for a `locked` one. Carries the visible keys after the toggle, in the order of `columns`. */
    'update',
    /** The reset button in the list was clicked; it only shows while `changed`. */
    'reset',
]);

const { t } = useTranslator();

const MENU_WIDTH = 256;
const MENU_HEIGHT = 420;

const chosen = computed(() => new Set(props.visible));

const count = computed(() => shownColumnCount(props.columns, props.visible));

function toggle(column) {
    const next = toggledColumnKeys(props.columns, props.visible, column);

    if (next) {
        emit('update', next);
    }
}
</script>

<template>
    <div class="cape-column-picker column-picker relative">
        <Menu :width="MENU_WIDTH" :max-height="MENU_HEIGHT" :label="label || t('Columns')">
            <template #trigger="{ toggle: toggleMenu, open }">
                <IconButton
                    :label="label || t('Columns')"
                    size="lg"
                    :variant="open ? 'active' : 'quiet'"
                    :tooltip="false"
                    @click="toggleMenu"
                >
                    <Icon name="cape:solid:columns" />
                </IconButton>
            </template>

            <template #default="{ close }">
                <p class="cape-column-picker__caption -mt-1 mb-1 border-b border-cape-neutral-100 px-3 py-2 dark:border-white/10">
                    <FieldCaption>{{ label || t('Columns') }}</FieldCaption>
                </p>

                <MenuItem
                    v-for="column in columns"
                    :key="column.key"
                    :checked="chosen.has(column.key)"
                    multiple
                    :disabled="column.locked"
                    @click="toggle(column)"
                >
                    <template #leading>
                        <span
                            class="flex h-4 w-4 shrink-0 items-center justify-center rounded-[min(var(--radius-cape-control),4px)] ring-1 ring-inset transition-colors"
                            :class="chosen.has(column.key)
                                ? (column.locked
                                    ? 'bg-cape-neutral-300 ring-cape-neutral-300 dark:bg-cape-neutral-600 dark:ring-cape-neutral-600'
                                    : 'bg-cape-primary-600 ring-cape-primary-600 dark:bg-cape-primary-500 dark:ring-cape-primary-500')
                                : 'bg-white ring-cape-neutral-300 dark:bg-cape-neutral-900 dark:ring-white/20'"
                        >
                            <Icon name="cape:solid:check-mark" v-if="chosen.has(column.key)" class="h-3 w-3 text-white" />
                        </span>
                    </template>

                    {{ column.label }}

                    <template #trailing><span class="hidden"></span></template>
                </MenuItem>

                <div v-if="changed" class="cape-column-picker__reset -mb-1 mt-1 border-t border-cape-neutral-100 p-2 dark:border-white/10">
                    <Button variant="secondary" size="sm" full-width @click="emit('reset'); close();">{{ resetLabel || t('Reset columns') }}</Button>
                </div>
            </template>
        </Menu>

        <!-- Outside the button: it clips its own overflow to keep the ripple inside the circle. -->
        <span
            v-if="changed"
            class="pointer-events-none absolute -top-0.5 -right-0.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-cape-primary-600 px-1 text-[10px] leading-none font-semibold text-white ring-2 ring-white dark:bg-cape-primary-500 dark:ring-cape-neutral-900"
        >{{ count }}</span>
    </div>
</template>
