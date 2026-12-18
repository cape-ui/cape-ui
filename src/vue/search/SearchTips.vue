<script setup>
import Icon from '../icons/Icon.vue';
import { ref } from 'vue';
import { createSearchTips } from '../../core/search/searchTips.js';
import { useController } from '../composables/useController.js';
import { useTranslator } from '../context/translator.js';
import IconButton from '../actions/IconButton.vue';
import Popover from '../overlays/Popover.vue';

defineProps({
    /** The search examples offered, each `{ example, description }`. Picking one sends its `example` with `pick`. */
    tips: { type: Array, required: true },
});

const emit = defineEmits([
    /** A tip was clicked. Carries its `example`. */
    'pick',
]);

const { t } = useTranslator();

const anchor = ref(null);

const { controller, view } = useController(createSearchTips, { emit, elements: { anchor: () => anchor.value } });
</script>

<template>
    <div ref="anchor" class="pointer-events-none">
        <IconButton class="pointer-events-auto" size="sm" :label="t('Search tips')" :aria-expanded="view.isOpen" @click="controller.toggle">
            <Icon name="cape:outline:information-circle" />
        </IconButton>

        <Popover :anchor="anchor" :open="view.isOpen" :width="view.width" @close="controller.close">
            <div class="p-2">
                <h3 class="px-2 pb-1 pt-1 text-xs font-semibold uppercase tracking-wide text-cape-neutral-500 dark:text-cape-neutral-400">{{ t('Search tips') }}</h3>
                <ul class="grid grid-cols-[max-content_1fr]">
                    <li v-for="tip in tips" :key="tip.example" class="col-span-2 grid grid-cols-subgrid">
                        <button
                            type="button"
                            class="col-span-2 grid min-h-9 grid-cols-subgrid items-baseline gap-x-4 rounded-cape-control px-2 py-2 text-start transition-colors hover:bg-cape-neutral-100 dark:hover:bg-white/10"
                            @click="controller.pick(tip)"
                        >
                            <span class="font-mono text-sm font-medium text-cape-neutral-950 dark:text-white">{{ tip.example }}</span>
                            <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ tip.description }}</span>
                        </button>
                    </li>
                </ul>
            </div>
        </Popover>
    </div>
</template>
