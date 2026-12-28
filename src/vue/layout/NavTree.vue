<script setup>
import Icon from '../icons/Icon.vue';
import { createNavTree, groupKey } from '../../core/layout/navTree.js';
import { tintOf } from '../../core/theme/tint.js';
import { useController } from '../composables/useController.js';
import { createRowGrowth } from '../../core/behaviour/rowGrowth.js';
import Badge from '../display/Badge.vue';
import { computed, onBeforeUnmount, onMounted } from 'vue';
import { useTheme } from '../context/theme.js';
import { useTranslator } from '../context/translator.js';

const props = defineProps({
    /**
     * The groups of links, each under its heading. A group without a `label` has no heading and never folds;
     * `key` is what `closed` names it by, its label when unset. `icon` is an icon from your icon set.
     * `description` is a quiet second line under the label, `badge` stands at the end of the link and takes
     * `badgeVariant` from the variants of a badge, such as `filled` for a count that waits for someone.
     *
     * @type {{ key?: string, label?: string, icon?: string, items: { label: string, href: string, icon?: string, description?: string, badge?: string, badgeVariant?: string }[] }[]}
     */
    groups: { type: Array, required: true },
    /** The `href` of the item that is the current page. */
    current: { type: String, default: '' },
    /** Group headings fold their items; the group holding the current item starts open. */
    collapsible: { type: Boolean, default: false },
    /** The keys of the folded groups, to remember them; an empty list opens all. Unset, the tree starts with only the group of the current item open and keeps the state itself. */
    closed: { type: Array, default: null },
    /** Accessible name of the navigation; "Navigation" when unset. */
    label: { type: String, default: null },
    /** `sm`, `md` or `lg`: the height of an entry, the text and the space between groups grow together. `sm` fits a long list, such as a documentation sidebar. Unset, the theme decides. */
    size: { type: String, default: null },
    /** What stands before the entries of a group: `none`, `dots` on a line, `line`, `branches`, `rings` on a line or `bullets` without one. Unset, the theme decides. */
    listStyle: { type: String, default: null },
    /** The surface under the current entry: `none`, `soft` or `solid`. Unset, the theme decides. */
    highlight: { type: String, default: null },
    /** The colour of that surface: `primary`, `neutral`, a name from the theme's `navTree.colors` or any CSS colour. Unset, the theme decides. */
    highlightColor: { type: String, default: null },
    /** The colour of the current entry's text and mark, with the same values. On a `solid` surface the text takes the colour that reads on it. Unset, the theme decides. */
    textColor: { type: String, default: null },
    /** The surface under each group: `none`, `filled` or `bordered`. Unset, the theme decides. */
    groupSurface: { type: String, default: null },
    /** `strong` headings stand out from their entries, `muted` ones step back behind them. Unset, the theme decides. */
    headings: { type: String, default: null },
});

const emit = defineEmits([
    /** An item was clicked, before the browser follows its link. Carries the item and the click; prevent the default to route by yourself. */
    'navigate',
    /** The new value of `closed`, as a heading is clicked or `current` moves into a folded group. */
    'update:closed',
]);

const theme = useTheme('navTree');
const size = computed(() => props.size ?? theme.size ?? 'md');
const scale = computed(() => theme.sizes?.[size.value] ?? theme.sizes?.md ?? {});
const { t } = useTranslator();

const { controller, view } = useController(createNavTree, { read: () => props, emit });

const growth = createRowGrowth();
const growthEvents = { mouseenter: growth.mouseEnter, mouseleave: growth.mouseLeave, focusin: growth.focusIn, focusout: growth.focusOut };

onMounted(growth.mount);
onBeforeUnmount(growth.destroy);

const ROW = "cape-nav-tree__row relative motion-safe:data-grown:transition-[width] data-grown:duration-[var(--cape-duration-fast)] data-grown:ease-out data-grown:before:absolute data-grown:before:inset-y-0 data-grown:before:right-[var(--cape-nav-inset,0px)] data-grown:before:left-[max(var(--cape-nav-inset,0px),var(--cape-nav-from,0px))] data-grown:before:content-['']";

// A finger cannot rest on a row to let it grow, so a long text takes further lines there.
const TEXT = 'truncate [@media(hover:none)]:wrap-anywhere [@media(hover:none)]:whitespace-normal';
const WRAPPING = '[@media(hover:none)]:h-auto [@media(hover:none)]:py-1 [@media(hover:none)]:rounded-cape-block';

const chosen = (option) => props[option] ?? theme[option];

const marker = computed(() => theme.listStyles[chosen('listStyle')] ?? {});
const isMarked = computed(() => Boolean(marker.value.mark));
const highlight = computed(() => theme.highlights[chosen('highlight')] ?? theme.highlights.soft);
const headingStyle = computed(() => theme.headingStyles[chosen('headings')] ?? theme.headingStyles.strong);
const surface = computed(() => theme.groupSurfaces[chosen('groupSurface')] ?? '');
const groupGap = computed(() => {
    if (!props.collapsible) {
        return scale.value.groups;
    }

    return surface.value || chosen('headings') === 'muted' ? 'gap-2' : 'gap-1';
});

const colors = computed(() => [theme.highlightColors[chosen('highlightColor')] ?? theme.tint.highlight, theme.textColors[chosen('textColor')] ?? theme.tint.text]);
const ownColors = computed(() => ({
    '--cape-nav-own-highlight': theme.highlightColors[chosen('highlightColor')] ? undefined : tintOf(theme, chosen('highlightColor')),
    '--cape-nav-own-text': theme.textColors[chosen('textColor')] ? undefined : tintOf(theme, chosen('textColor')),
}));

const column = computed(() =>
    view.value.hasGroupIcons
        ? '[--cape-nav-at:calc(0.75rem+var(--cape-nav-glyph)/2)] [--cape-nav-indent:calc(1.5rem+var(--cape-nav-glyph))]'
        : '[--cape-nav-at:1rem] [--cape-nav-indent:2.125rem]',
);

function isIndented(group) {
    return group.label && isMarked.value ? true : view.value.hasGroupIcons && !view.value.hasIcons(group);
}

function isCurrent(item) {
    return item.href === props.current;
}

function itemClasses(group, item) {
    return [
        item.description ? [scale.value.tall, 'rounded-cape-block'] : [scale.value.row, WRAPPING, 'rounded-cape-control'],
        isIndented(group) ? '[--cape-nav-start:var(--cape-nav-indent)]' : '',
        group.label ? marker.value.item : '',
        isCurrent(item) ? [theme.items.active, highlight.value.item] : headingStyle.value.inactive ?? theme.items.inactive,
    ];
}

function badgeVariant(item) {
    return isCurrent(item) && chosen('highlight') === 'solid' ? 'filled' : item.badgeVariant;
}
</script>

<template>
    <nav
        class="cape-nav-tree flex flex-col [--cape-nav-line:var(--color-cape-neutral-300)] dark:[--cape-nav-line:color-mix(in_oklab,white_20%,transparent)]"
        :class="[scale.nav, scale.glyph, column, colors, highlight.nav, groupGap]"
        :style="ownColors"
        :data-size="size"
        :data-list-style="chosen('listStyle')"
        :data-highlight="chosen('highlight')"
        :data-group-surface="chosen('groupSurface')"
        :aria-label="label ?? t('Navigation')"
    >
        <div v-for="(group, at) in groups" :key="groupKey(group) || at" class="cape-nav-tree__group" :class="group.label ? surface : ''" :data-state="view.isOpen(group) ? 'open' : 'closed'">
            <div v-if="group.label">
                <div :class="[ROW, theme.grown]" v-on="growthEvents">
                    <component
                        :is="view.folds(group) ? 'button' : 'p'"
                        :type="view.folds(group) ? 'button' : undefined"
                        class="cape-nav-tree__heading relative mx-[var(--cape-nav-inset,0px)] flex items-center gap-2 px-[calc(0.75rem-var(--cape-nav-inset,0px))]"
                        :class="[
                            scale.row,
                            WRAPPING,
                            headingStyle.heading,
                            view.folds(group) ? 'w-[calc(100%-2*var(--cape-nav-inset,0px))] rounded-cape-control text-left transition-colors hover:bg-cape-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cape-primary-500 dark:hover:bg-white/5' : '',
                        ]"
                        :aria-expanded="view.folds(group) ? view.isOpen(group) : undefined"
                        @click="controller.toggle(group)"
                    >
                        <span v-if="view.hasGroupIcons" class="cape-nav-tree__icon mr-1 size-(--cape-nav-glyph) shrink-0 text-cape-neutral-500 dark:text-cape-neutral-400">
                            <Icon v-if="group.icon" :name="group.icon" class="size-full" />
                        </span>
                        <span class="min-w-0 flex-1" :class="TEXT">{{ group.label }}</span>
                        <Icon v-if="view.folds(group)" name="cape:solid:chevron-down" class="h-4 w-4 shrink-0 text-cape-neutral-400 transition-transform duration-200 ease-out motion-reduce:transition-none dark:text-cape-neutral-500" :class="view.isOpen(group) ? 'rotate-180' : ''" />
                    </component>
                </div>
            </div>

            <ul v-show="view.isOpen(group)" class="cape-nav-tree__items flex flex-col gap-px">
                <li v-for="(item, index) in group.items" :key="item.href" class="group/entry" :class="isCurrent(item) ? highlight.entry : ''">
                    <div :class="[ROW, item.description ? 'data-grown:before:rounded-cape-block' : 'data-grown:before:rounded-cape-control', theme.grown, group.label ? marker.row : '']" v-on="growthEvents">
                        <a
                            :href="item.href"
                            class="cape-nav-tree__item relative mr-[var(--cape-nav-inset,0px)] ml-[max(var(--cape-nav-inset,0px),var(--cape-nav-from,0px))] flex items-center gap-2 pr-[calc(0.75rem-var(--cape-nav-inset,0px))] pl-[calc(var(--cape-nav-start,0.75rem)-max(var(--cape-nav-inset,0px),var(--cape-nav-from,0px)))] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cape-primary-500"
                            :class="itemClasses(group, item)"
                            :aria-current="isCurrent(item) ? 'page' : undefined"
                            :data-state="isCurrent(item) ? 'active' : 'inactive'"
                            @click="emit('navigate', item, $event)"
                        >
                            <span v-if="view.hasIcons(group)" class="cape-nav-tree__icon mr-1 size-(--cape-nav-glyph) shrink-0" :class="isCurrent(item) ? '' : 'text-cape-neutral-500 dark:text-cape-neutral-400'">
                                <Icon v-if="item.icon" :name="item.icon" class="size-full" />
                            </span>
                            <span class="min-w-0 flex-1">
                                <span class="block" :class="TEXT">{{ item.label }}</span>
                                <span v-if="item.description" class="cape-nav-tree__description block font-normal" :class="[TEXT, scale.description, isCurrent(item) ? 'opacity-80' : 'text-cape-neutral-500 dark:text-cape-neutral-400']">{{ item.description }}</span>
                            </span>
                            <Badge v-if="item.badge" class="cape-nav-tree__badge shrink-0" :variant="badgeVariant(item)">{{ item.badge }}</Badge>
                        </a>
                        <template v-if="group.label && isMarked">
                            <span v-if="marker.rail" aria-hidden="true" class="cape-nav-tree__rail pointer-events-none absolute" :class="[marker.rail, view.leadsToCurrent(group, index) ? marker.path : '']"></span>
                            <span aria-hidden="true" class="cape-nav-tree__mark pointer-events-none absolute" :class="[marker.mark, isCurrent(item) ? marker.current : marker.idle]"></span>
                        </template>
                    </div>
                </li>
            </ul>
        </div>
    </nav>
</template>
