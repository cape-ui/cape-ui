<script setup>
import { useTranslator } from '../../context/translator.js';
import Icon from '../../icons/Icon.vue';
import IconButton from '../../actions/IconButton.vue';
import { stepTabs } from '../../../core/display/tabs.js';
import { createTabDrop } from '../../../core/filemanager/dropTargets.js';
import { useController } from '../../composables/useController.js';

defineProps({
    /** The open tabs, each a place: `{ volume, folderId }`. */
    tabs: { type: Array, required: true },
    /** The position of the tab that is shown, counted from 0. */
    active: { type: Number, required: true },
    /** A function `(tab) => string` giving a tab its name. */
    labelOf: { type: Function, required: true },
});

const emit = defineEmits(['select', 'close', 'add', 'drop']);
const { t } = useTranslator();

const { controller, view } = useController(createTabDrop, { emit });

// Kept from the file manager, whose arrow keys move the selection in the list.
function step(event) {
    const to = stepTabs(event);

    if (to !== undefined) {
        event.stopPropagation();
        emit('select', to);
    }
}
</script>

<template>
    <div class="flex h-8 shrink-0 items-stretch border-b border-cape-neutral-200 bg-cape-neutral-100/80 dark:border-white/10 dark:bg-white/[0.03]" role="tablist" :aria-label="t('Tabs')" @keydown="step">
        <div
            v-for="(tab, index) in tabs"
            :key="index"
            role="tab"
            :aria-selected="index === active"
            :tabindex="index === active ? 0 : -1"
            class="group relative flex min-w-0 flex-1 cursor-default select-none items-center justify-center border-r border-cape-neutral-200 px-7 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cape-primary-500 dark:border-white/10"
            :class="[
                index === active ? 'bg-white font-medium text-cape-neutral-900 dark:bg-cape-neutral-900 dark:text-white' : 'text-cape-neutral-600 hover:bg-cape-neutral-200/60 dark:text-cape-neutral-400 dark:hover:bg-white/5',
                view.hovered === index ? 'ring-2 ring-inset ring-cape-primary-500' : '',
            ]"
            @click="emit('select', index)"
            @mousedown.middle.prevent="emit('close', index)"
            @dragover="controller.over($event, index)"
            @dragleave="controller.leave"
            @drop.prevent="controller.drop($event, index)"
        >
            <span class="absolute inset-y-0 left-1 flex items-center opacity-0 transition-opacity duration-[var(--cape-duration-hover)] ease-out focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
                <IconButton :label="t('Close tab')" size="xs" @click.stop="emit('close', index)">
                    <Icon name="cape:outline:x-mark" />
                </IconButton>
            </span>
            <span class="truncate">{{ labelOf(tab) }}</span>
        </div>
        <IconButton :label="t('New tab')" size="xs" class="mx-1 self-center" @click="emit('add')">
            <Icon name="cape:outline:plus" />
        </IconButton>
    </div>
</template>
