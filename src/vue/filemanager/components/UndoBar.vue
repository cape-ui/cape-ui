<script setup>
import { useTranslator } from '../../context/translator.js';
import Icon from '../../icons/Icon.vue';
import { KEYS } from '../../../core/filemanager/shortcuts.js';
import { createUndoBar } from '../../../core/filemanager/undoBar.js';
import { useController } from '../../composables/useController.js';

const props = defineProps({
    /** What can be undone: `{ id, message }`. `null` hides the bar; a new `id` restarts the time it stays visible. */
    notice: { type: Object, default: null },
});

const emit = defineEmits(['undo', 'close']);
const { t } = useTranslator();

const { controller } = useController(createUndoBar, { read: () => props, emit });
</script>

<template>
    <Transition
        enter-active-class="transition duration-[180ms] ease-out"
        enter-from-class="translate-y-2 opacity-0"
        leave-active-class="transition duration-[160ms] ease-in"
        leave-to-class="translate-y-2 opacity-0"
    >
        <div
            v-if="notice"
            :key="notice.id"
            role="status"
            class="pointer-events-auto flex items-center gap-3 rounded-full bg-cape-neutral-900 py-1.5 pl-4 pr-1.5 text-sm text-white shadow-lg dark:bg-cape-neutral-800"
            @mouseenter="controller.setHovered(true)"
            @mouseleave="controller.setHovered(false)"
        >
            <span class="whitespace-nowrap">{{ notice.message }}</span>
            <button type="button" class="inline-flex h-7 items-center gap-2 rounded-full bg-white/15 px-3 font-medium hover:bg-white/25" @click="emit('undo')">
                {{ t('Undo') }}
                <kbd class="rounded-cape-control bg-white/15 px-1 font-sans text-xs text-white/80 pointer-coarse:hidden">{{ KEYS.undo }}</kbd>
            </button>
            <button type="button" class="flex h-7 w-7 items-center justify-center rounded-full text-white/70 hover:bg-white/15 hover:text-white" :aria-label="t('Close')" @click="emit('close')">
                <Icon name="cape:outline:x-mark" class="h-4 w-4" />
            </button>
        </div>
    </Transition>
</template>
