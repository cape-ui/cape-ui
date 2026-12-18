<script setup>
import { createTableOfContents, headingDepth } from '../../core/layout/tableOfContents.js';
import { useController } from '../composables/useController.js';
import { useTranslator } from '../context/translator.js';

const props = defineProps({
    /**
     * The headings of the page; `level` 1 is the outermost and each further level indents once.
     *
     * @type {{ id: string, label: string, level?: number }[]}
     */
    items: { type: Array, default: () => [] },
    /** The caption above the list; "On this page" when unset. */
    title: { type: String, default: null },
    /** Pixels from the top of the window at which a heading counts as reached. */
    offset: { type: Number, default: 80 },
});

const { t } = useTranslator();

const { controller, view } = useController(createTableOfContents, { read: () => props });

const INDENTS = ['pl-3', 'pl-6', 'pl-9', 'pl-12'];

function indentOf(item) {
    return INDENTS[headingDepth(props.items, item, INDENTS.length - 1)];
}
</script>

<template>
    <nav v-if="items.length" class="cape-table-of-contents text-sm" :aria-label="title ?? t('On this page')">
        <p class="cape-table-of-contents__title mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-cape-neutral-500 dark:text-cape-neutral-400">{{ title ?? t('On this page') }}</p>
        <ul class="flex flex-col border-l border-cape-neutral-200 dark:border-white/10">
            <li v-for="item in items" :key="item.id">
                <a
                    :href="`#${item.id}`"
                    class="cape-table-of-contents__link -ml-px flex min-h-8 items-center border-l py-1 pr-2 leading-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cape-primary-500"
                    :class="[
                        indentOf(item),
                        view.active === item.id
                            ? 'border-cape-primary-500 font-medium text-cape-primary-700 dark:border-cape-primary-400 dark:text-cape-primary-300'
                            : 'border-transparent text-cape-neutral-500 hover:border-cape-neutral-400 hover:text-cape-neutral-900 dark:text-cape-neutral-400 dark:hover:border-white/30 dark:hover:text-white',
                    ]"
                    :aria-current="view.active === item.id ? 'location' : undefined"
                    :data-state="view.active === item.id ? 'active' : 'inactive'"
                >{{ item.label }}</a>
            </li>
        </ul>
    </nav>
</template>
