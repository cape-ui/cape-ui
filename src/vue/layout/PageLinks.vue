<script setup>
import { useTranslator } from '../context/translator.js';

defineProps({
    /**
     * The page before this one. Unset, its tile is left out.
     *
     * @type {{ label: string, href: string }|null}
     */
    previous: { type: Object, default: null },
    /**
     * The page after this one. Unset, its tile is left out.
     *
     * @type {{ label: string, href: string }|null}
     */
    next: { type: Object, default: null },
});

const emit = defineEmits([
    /** The previous or next tile was clicked, before the browser follows it. Carries the link you passed and the click; prevent the default to route by yourself. */
    'navigate',
]);

const { t } = useTranslator();

const tile = 'cape-page-links__link flex min-w-0 flex-col gap-0.5 rounded-cape-card px-4 py-3 ring-1 ring-cape-neutral-200 transition-colors hover:bg-cape-neutral-50 hover:ring-cape-neutral-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cape-primary-500 dark:ring-white/10 dark:hover:bg-white/5 dark:hover:ring-white/20';
const caption = 'text-xs font-medium text-cape-neutral-500 dark:text-cape-neutral-400';
const title = 'truncate text-sm font-semibold text-cape-primary-700 dark:text-cape-primary-300';
</script>

<template>
    <nav v-if="previous || next" class="cape-page-links grid gap-3 sm:grid-cols-2" :aria-label="t('Previous and next page')" data-prose-reset>
        <a v-if="previous" :href="previous.href" rel="prev" :class="tile" @click="emit('navigate', previous, $event)">
            <span :class="caption">{{ t('Previous') }}</span>
            <span :class="title">{{ previous.label }}</span>
        </a>
        <a v-if="next" :href="next.href" rel="next" :class="[tile, 'items-end text-right sm:col-start-2']" @click="emit('navigate', next, $event)">
            <span :class="caption">{{ t('Next') }}</span>
            <span :class="[title, 'max-w-full']">{{ next.label }}</span>
        </a>
    </nav>
</template>
