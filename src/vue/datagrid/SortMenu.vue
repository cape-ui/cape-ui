<script setup>
import Icon from '../icons/Icon.vue';
import FieldCaption from '../forms/FieldCaption.vue';
import IconButton from '../actions/IconButton.vue';
import Menu from '../overlays/Menu.vue';
import MenuItem from '../overlays/MenuItem.vue';
import { useTranslator } from '../context/translator.js';

defineProps({
    /** The sortable fields, each `{ field, label }`. */
    options: { type: Array, required: true },
    /** The field the list is sorted by right now. */
    sort: { type: String, default: '' },
    /** The current direction, `asc` or `desc`, shown beside the active field. */
    dir: { type: String, default: 'desc' },
    /** The accessible name of the button and the heading of its list. "Sort by" when unset. */
    label: { type: String, default: '' },
});

const emit = defineEmits([
    /** A field was picked in the menu, the active one too. Carries the field; flipping the direction is the caller's. */
    'sort',
]);

const { t } = useTranslator();

const MENU_WIDTH = 224;
const MENU_HEIGHT = 420;
</script>

<template>
    <div class="cape-sort-menu datagrid-sort-menu">
        <Menu :width="MENU_WIDTH" :max-height="MENU_HEIGHT" :label="label || t('Sort by')">
            <template #trigger="{ toggle, open }">
                <IconButton
                    :label="label || t('Sort by')"
                    size="lg"
                    :variant="open ? 'active' : 'quiet'"
                    :tooltip="false"
                    @click="toggle"
                >
                    <Icon name="cape:solid:sort" />
                </IconButton>
            </template>

            <p class="cape-sort-menu__caption -mt-1 mb-1 border-b border-cape-neutral-100 px-3 py-2 dark:border-white/10">
                <FieldCaption>{{ label || t('Sort by') }}</FieldCaption>
            </p>

            <MenuItem
                v-for="option in options"
                :key="option.field"
                :checked="sort === option.field"
                :class="sort === option.field ? 'font-medium text-cape-primary-700 dark:text-cape-primary-300' : ''"
                @click="emit('sort', option.field)"
            >
                <span class="min-w-0 flex-1 truncate">{{ option.label }}</span>

                <template #trailing>
                    <span
                        v-if="sort === option.field"
                        class="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-cape-primary-600 dark:text-cape-primary-400"
                    >
                        {{ dir === 'asc' ? t('Asc') : t('Desc') }}
                        <Icon name="cape:outline:chevron-down" class="h-3 w-3" :class="dir === 'asc' ? 'rotate-180' : ''" stroke-width="2" />
                    </span>
                </template>
            </MenuItem>
        </Menu>
    </div>
</template>
