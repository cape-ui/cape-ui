<script setup>
import Icon from '../icons/Icon.vue';
import { ref, useId } from 'vue';
import MenuItem from './MenuItem.vue';
import Popover from './Popover.vue';
import { provideMenuLevel, useMenuLevel } from './menuLevel.js';
import { createMenuSub } from '../../core/overlays/menuSub.js';
import { useController } from '../composables/useController.js';

const props = defineProps({
    /** The text of the entry that opens the submenu, also the accessible name of the submenu. */
    label: { type: String, required: true },
    /** A second, smaller line under the label. */
    description: { type: String, default: '' },
    /** Greys the entry out; the submenu does not open. */
    disabled: { type: Boolean, default: false },
    /** Width of the submenu in pixels. */
    width: { type: Number, default: 200 },
    /** Height in pixels after which the submenu scrolls. Unset, it grows with its entries. */
    maxHeight: { type: Number, default: null },
    /** The current choice inside, shown beside the label: "Effort · High". */
    value: { type: String, default: '' },
});

const parent = useMenuLevel();

const id = useId();
const wrapper = ref(null);
const item = ref(null);
const panel = ref(null);

const { controller, view } = useController(createMenuSub, {
    parent,
    read: () => props,
    elements: { wrapper: () => wrapper.value, item: () => item.value?.$el ?? null, panel: () => panel.value },
});

provideMenuLevel(controller.level);
</script>

<template>
    <div ref="wrapper" role="none" class="cape-menu-sub" :data-state="view.state" @mouseenter="controller.show(false)" @keydown="controller.itemKeydown">
        <MenuItem
            ref="item"
            keep-open
            :disabled="disabled"
            :description="description"
            aria-haspopup="menu"
            :aria-expanded="String(view.open)"
            :aria-controls="view.open ? id : undefined"
            @click="controller.show($event.detail === 0)"
        >
            <template v-if="$slots.leading || $slots.icon" #leading>
                <!-- Whatever stands before the label of the entry; wins over the `icon` slot. -->
                <slot name="leading">
                    <!-- An icon before the label of the entry. -->
                    <slot name="icon" />
                </slot>
            </template>
            {{ label }}
            <template #trailing>
                <span class="flex shrink-0 items-center gap-1.5">
                    <span v-if="value" class="cape-menu-sub__value text-xs text-cape-neutral-500 dark:text-cape-neutral-400">{{ value }}</span>
                    <Icon name="cape:solid:chevron-right" class="cape-menu-sub__chevron h-4 w-4 shrink-0 opacity-60" />
                </span>
            </template>
        </MenuItem>

        <Popover
            :anchor="wrapper"
            :open="view.open"
            :width="width"
            side="right"
            align="start"
            :offset="0"
            :backdrop="false"
            @close="controller.close"
        >
            <div
                :id="id"
                ref="panel"
                role="menu"
                tabindex="-1"
                :aria-label="label"
                :data-cape-menu="parent.root.id"
                class="cape-menu__panel relative py-1 focus:outline-none"
                :class="maxHeight ? 'slim-scrollbar overflow-y-auto' : ''"
                :style="maxHeight ? { maxHeight: `${maxHeight}px` } : undefined"
                @keydown="controller.panelKeydown"
                @mouseenter="parent.holdSub()"
            >
                <!-- The entries of the submenu. -->
                <slot />
            </div>
        </Popover>
    </div>
</template>
