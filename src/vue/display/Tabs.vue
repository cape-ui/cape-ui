<script setup>
import { computed } from 'vue';
import { createTabs, hasTabCount as hasCount, tabState } from '../../core/display/tabs.js';
import { useController } from '../composables/useController.js';
import IconButton from '../actions/IconButton.vue';
import Icon from '../icons/Icon.vue';
import Tooltip from '../overlays/Tooltip.vue';
import { vRipple } from '../directives/ripple.js';
import { useTheme } from '../context/theme.js';

const props = defineProps({
    /**
     * A tab may be `disabled` — kept in place, greyed and out of reach. Hiding it instead would
     * make the strip jump and move click targets under the pointer, and "0 of these" is itself
     * an answer.
     *
     * @type {{ key: string, label: string, icon?: string, count?: number|null, disabled?: boolean,
     *          mark?: { icon: string, text?: string }|null }[]}
     */
    items: { type: Array, required: true },
    /** The `key` of the active tab. */
    modelValue: { type: String, default: '' },
    /** A key of the theme's tab variants: `underline`, `tinted` for a light fill behind the active tab, `faded` for a fill that runs out towards the top, or `pill` for rounded buttons with a ripple on the line, round when a tab shows only its icon. Unset, the theme decides. */
    variant: { type: String, default: null },
    /** `sm`, `md` or `lg`: label, spacing, icon and count grow together. Unset, the theme decides. */
    size: { type: String, default: null },
    /**
     * Tabs with an icon show only the icon, in the proportions of an icon button; the label
     * becomes their accessible name and tooltip. A count sits as a small badge on the corner of the icon.
     */
    iconOnly: { type: Boolean, default: false },
});

const emit = defineEmits([
    /** The `key` of the tab chosen by click or arrow key. */
    'update:modelValue',
]);

const theme = useTheme('tabs');
const buttons = useTheme('iconButton');

const variant = computed(() => props.variant ?? theme.variant ?? 'underline');

const skin = computed(() => theme.variants[variant.value] ?? theme.variants.underline);

const size = computed(() => props.size ?? theme.size ?? 'md');

const scale = computed(() => theme.sizes[size.value] ?? theme.sizes.md);

const Bare = (_, { slots }) => slots.default?.();

const { controller, view } = useController(createTabs, { read: () => props, emit });

function isIconOnly(item) {
    return props.iconOnly && Boolean(item.icon);
}

function buttonVariant(item) {
    return buttons.variants[skin.value.button[stateOf(item)]] ?? '';
}

function stateOf(item) {
    return tabState(item, props.modelValue);
}
</script>

<template>
    <div class="cape-tabs" role="tablist" @keydown="controller.keydown" :class="skin.strip" :data-variant="variant" :data-size="size" :data-icon-only="iconOnly ? '' : undefined">
        <component
            :is="isIconOnly(item) && !skin.button ? Tooltip : Bare"
            v-for="item in items"
            :key="item.key"
            :text="view.markUnderPointer === item.key ? '' : item.label"
        >
            <span v-if="skin.button" class="cape-tabs__tab" :class="[skin.tab, skin[stateOf(item)]]" :data-state="stateOf(item)">
                <IconButton
                    v-if="isIconOnly(item)"
                    :label="item.label"
                    :variant="skin.button[stateOf(item)]"
                    :size="size"
                    :disabled="item.disabled === true"
                    role="tab"
                    :aria-selected="modelValue === item.key"
                    :tabindex="view.stop === item.key ? 0 : -1"
                    @click.stop="emit('update:modelValue', item.key)"
                >
                    <Icon :name="item.icon" class="cape-tabs__icon" />
                </IconButton>

                <button
                    v-else
                    v-ripple="item.disabled !== true"
                    type="button"
                    :disabled="item.disabled === true"
                    role="tab"
                    :aria-selected="modelValue === item.key"
                    :tabindex="view.stop === item.key ? 0 : -1"
                    @click.stop="emit('update:modelValue', item.key)"
                    class="cape-tabs__pill"
                    :class="[skin.pill, scale.pill, buttonVariant(item)]"
                >
                    <Icon v-if="item.icon" :name="item.icon" class="cape-tabs__icon shrink-0" :class="scale.glyph" />

                    {{ item.label }}<span
                        v-if="hasCount(item)"
                        class="cape-tabs__count font-accent ml-0.5 rounded-cape-control font-semibold tabular-nums"
                        :class="[scale.count, modelValue === item.key ? skin.countActive : skin.countInactive]"
                    >
                        <!-- The content of a tab's count badge, shown only for tabs with a `count`; wins over `count`. -->
                        <slot name="count" :item="item" :active="modelValue === item.key">{{ item.count }}</slot>
                    </span>
                </button>

                <span
                    v-if="hasCount(item) && isIconOnly(item)"
                    class="cape-tabs__count font-accent -right-1 top-0"
                    :class="[theme.badge, modelValue === item.key ? skin.badgeActive : skin.badgeInactive]"
                ><slot name="count" :item="item" :active="modelValue === item.key">{{ item.count }}</slot></span>
            </span>

            <button
                v-else
                type="button"
                :disabled="item.disabled === true"
                role="tab"
                    :aria-selected="modelValue === item.key"
                    :tabindex="view.stop === item.key ? 0 : -1"
                :data-state="stateOf(item)"
                :aria-label="isIconOnly(item) ? item.label : undefined"
                @click.stop="emit('update:modelValue', item.key)"
                class="cape-tabs__tab"
                :class="[skin.tab, isIconOnly(item) ? `relative ${scale.iconTab}` : scale.tab, skin[stateOf(item)]]"
            >
                <Icon v-if="item.icon" :name="item.icon" class="cape-tabs__icon shrink-0" :class="isIconOnly(item) ? scale.iconGlyph : scale.glyph" />

                <template v-if="!isIconOnly(item)">{{ item.label }}</template><span
                    v-if="hasCount(item) && isIconOnly(item)"
                    class="cape-tabs__count font-accent right-0.5 top-0.5"
                    :class="[theme.badge, modelValue === item.key ? skin.badgeActive : skin.badgeInactive]"
                ><slot name="count" :item="item" :active="modelValue === item.key">{{ item.count }}</slot></span><span
                    v-else-if="hasCount(item)"
                    class="cape-tabs__count font-accent ml-0.5 rounded-cape-control font-semibold tabular-nums"
                    :class="[scale.count, modelValue === item.key ? skin.countActive : skin.countInactive]"
                ><slot name="count" :item="item" :active="modelValue === item.key">{{ item.count }}</slot></span>

                <!-- A verdict about what is inside, as a shape rather than a colour. -->
                <Tooltip v-if="item.mark" :text="item.mark.text || ''">
                    <Icon
                        :name="item.mark.icon"
                        @mouseenter="controller.enterMark(item.key)"
                        @mouseleave="controller.leaveMark()"
                        class="cape-tabs__mark ml-0.5 h-3.5 w-3.5 text-cape-neutral-400 dark:text-cape-neutral-500" />
                </Tooltip>
            </button>
        </component>

        <!-- What belongs to the strip as a whole, after the last tab, such as an action. -->
        <slot name="end" />
    </div>
</template>
