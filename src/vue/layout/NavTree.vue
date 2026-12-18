<script setup>
import Icon from '../icons/Icon.vue';
import { createNavTree } from '../../core/layout/navTree.js';
import { useController } from '../composables/useController.js';
import Badge from '../display/Badge.vue';
import { computed } from 'vue';
import { useTheme } from '../context/theme.js';
import { useTranslator } from '../context/translator.js';

const props = defineProps({
    /**
     * The groups of links, each under its heading; a `badge` stands at the end of its link.
     *
     * @type {{ label: string, items: { label: string, href: string, badge?: string }[] }[]}
     */
    groups: { type: Array, required: true },
    /** The `href` of the item that is the current page. */
    current: { type: String, default: '' },
    /** Group headings fold their items; the group holding the current item starts open. */
    collapsible: { type: Boolean, default: false },
    /** Accessible name of the navigation; "Navigation" when unset. */
    label: { type: String, default: null },
    /** `sm`, `md` or `lg`: the height of an entry, the text and the space between groups grow together. `sm` fits a long list, such as a documentation sidebar. Unset, the theme decides. */
    size: { type: String, default: null },
});

const emit = defineEmits([
    /** An item was clicked, before the browser follows its link. Carries the item and the click; prevent the default to route by yourself. */
    'navigate',
]);

const theme = useTheme('navTree');
const size = computed(() => props.size ?? theme.size ?? 'md');
const scale = computed(() => theme.sizes?.[size.value] ?? theme.sizes?.md ?? {});
const { t } = useTranslator();

const { controller, view } = useController(createNavTree, { read: () => props });
</script>

<template>
    <nav class="cape-nav-tree flex flex-col" :class="[scale.nav, collapsible ? 'gap-1' : scale.groups]" :data-size="size" :aria-label="label ?? t('Navigation')">
        <div v-for="group in groups" :key="group.label" class="cape-nav-tree__group" :data-state="view.isOpen(group) ? 'open' : 'closed'">
            <button
                v-if="collapsible"
                type="button"
                class="cape-nav-tree__heading flex w-full items-center justify-between gap-2 rounded-cape-control px-3 text-left font-semibold text-cape-neutral-900 transition-colors hover:bg-cape-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cape-primary-500 dark:text-white dark:hover:bg-white/5"
                :class="scale.row"
                :aria-expanded="view.isOpen(group)"
                @click="controller.toggle(group)"
            >
                <span class="truncate">{{ group.label }}</span>
                <Icon name="cape:solid:chevron-down" class="h-4 w-4 shrink-0 text-cape-neutral-400 transition-transform duration-200 ease-out motion-reduce:transition-none dark:text-cape-neutral-500" :class="view.isOpen(group) ? 'rotate-180' : ''" />
            </button>
            <p v-else :class="scale.row" class="cape-nav-tree__heading flex items-center px-3 font-semibold text-cape-neutral-900 dark:text-white">
                <span class="truncate">{{ group.label }}</span>
            </p>

            <ul v-show="view.isOpen(group)" class="cape-nav-tree__items flex flex-col gap-px">
                <li v-for="item in group.items" :key="item.href">
                    <a
                        :href="item.href"
                        class="cape-nav-tree__item flex items-center gap-2 rounded-cape-control px-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cape-primary-500"
                        :class="[scale.row, item.href === current ? theme.items.active : theme.items.inactive]"
                        :aria-current="item.href === current ? 'page' : undefined"
                        :data-state="item.href === current ? 'active' : 'inactive'"
                        @click="emit('navigate', item, $event)"
                    >
                        <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
                        <Badge v-if="item.badge" class="shrink-0">{{ item.badge }}</Badge>
                    </a>
                </li>
            </ul>
        </div>
    </nav>
</template>
