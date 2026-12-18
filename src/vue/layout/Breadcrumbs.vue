<script setup>
import Icon from '../icons/Icon.vue';
import { useTranslator } from '../context/translator.js';

defineProps({
    /**
     * The trail from the top down; the last entry is the current page and is not a link.
     *
     * @type {{ label: string, href?: string }[]}
     */
    items: { type: Array, required: true },
});

const emit = defineEmits([
    /** A linked entry was clicked, before the browser follows it. Carries the entry and the click; prevent the default to route by yourself. */
    'navigate',
]);

const { t } = useTranslator();
</script>

<template>
    <nav class="cape-breadcrumbs text-sm" :aria-label="t('Breadcrumb')">
        <ol class="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
            <li v-for="(item, index) in items" :key="index" class="flex min-w-0 items-center gap-1.5">
                <Icon name="cape:solid:chevron-right" v-if="index > 0" class="h-4 w-4 shrink-0 text-cape-neutral-300 dark:text-cape-neutral-600" />
                <span
                    v-if="index === items.length - 1"
                    class="cape-breadcrumbs__current truncate font-medium text-cape-neutral-900 dark:text-white"
                    aria-current="page"
                >{{ item.label }}</span>
                <a
                    v-else-if="item.href"
                    :href="item.href"
                    class="cape-breadcrumbs__link truncate pointer-coarse:-my-2 pointer-coarse:py-2 rounded-[min(var(--radius-cape-control),0.125rem)] text-cape-neutral-500 transition-colors hover:text-cape-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cape-primary-500 dark:text-cape-neutral-400 dark:hover:text-white"
                    @click="emit('navigate', item, $event)"
                >{{ item.label }}</a>
                <span v-else class="truncate text-cape-neutral-500 dark:text-cape-neutral-400">{{ item.label }}</span>
            </li>
        </ol>
    </nav>
</template>
