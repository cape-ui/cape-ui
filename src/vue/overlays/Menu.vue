<script setup>
import { onUpdated, ref, useId } from 'vue';
import Popover from './Popover.vue';
import { provideMenuLevel } from './menuLevel.js';
import { createMenu } from '../../core/overlays/menu.js';
import { useController } from '../composables/useController.js';

const props = defineProps({
    /** Width of the menu in pixels, `trigger` for the width of its trigger, or `content` to grow with its longest entry. */
    width: { type: [Number, String], default: 200 },
    /** The least width in pixels when `width` is `trigger` or `content`. */
    minWidth: { type: Number, default: null },
    /** Height in pixels after which the menu scrolls. Unset, it grows with its entries. */
    maxHeight: { type: Number, default: null },
    /** The side of the trigger the menu opens on. Allowed: bottom | top | left | right */
    side: { type: String, default: 'bottom' },
    /** How the menu lines up with the trigger. Allowed: start | center | end. Unset, a menu above or below follows where the trigger sits in the window. */
    align: { type: String, default: null },
    /** Distance in pixels between the trigger and the menu. */
    offset: { type: Number, default: 4 },
    /** `click` opens the menu from the control in the `trigger` slot. `context` makes that slot an area whose right-click or long press opens the menu at the pointer. */
    trigger: { type: String, default: 'click' },
    /** The accessible name of the menu. Unset, a click menu is named by its trigger; a context menu needs one. */
    label: { type: String, default: '' },
    /** The lowest layer the menu renders on. Inside a modal it lands above that modal on its own. */
    zIndex: { type: Number, default: 60 },
    /** Whether the menu is open. Set it to open and close the menu from outside as well; unset, the menu keeps track on its own. */
    open: { type: Boolean, default: null },
    /** Switched off, the trigger opens nothing and a context area leaves the browser's own menu alone. */
    disabled: { type: Boolean, default: false },
});

const emit = defineEmits([
    /** The new value of `open`. */
    'update:open',
]);

const id = useId();
const anchor = ref(null);
const panel = ref(null);
const popover = ref(null);

const { controller, view } = useController(createMenu, {
    id,
    read: () => props,
    emit,
    elements: { anchor: () => anchor.value, panel: () => panel.value, popover: () => popover.value },
});

provideMenuLevel(controller.level);

onUpdated(controller.syncTrigger);

defineExpose({ openAt: controller.openAt, close: controller.close });
</script>

<template>
    <div
        v-if="view.isContext"
        ref="anchor"
        class="cape-menu contents [-webkit-touch-callout:none]"
        :data-state="view.state"
        @contextmenu="controller.contextMenu"
        @pointerdown="controller.pointerDown"
        @pointermove="controller.pointerMove"
        @pointerup="controller.cancelPress"
        @pointercancel="controller.cancelPress"
    >
        <!-- The control that opens the menu, normally a button calling `toggle`; for a context menu, the area that answers the right-click or long press. -->
        <slot name="trigger" :open="view.open" :open-at="controller.openAt" />
    </div>
    <span v-else ref="anchor" class="cape-menu inline-flex" :data-state="view.state" @keydown="controller.triggerKeydown">
        <slot name="trigger" :toggle="controller.toggle" :open="view.open" />
    </span>

    <Popover
        ref="popover"
        :anchor="view.anchor"
        :open="view.open"
        :width="view.width"
        :side="side"
        :align="view.align"
        :offset="offset"
        :z-index="zIndex"
        @close="controller.close"
    >
        <div
            :id="id"
            ref="panel"
            role="menu"
            tabindex="-1"
            :aria-labelledby="view.labelledBy"
            :aria-label="label || undefined"
            :data-cape-menu="id"
            class="cape-menu__panel relative py-1 focus:outline-none"
            :class="maxHeight ? 'slim-scrollbar overflow-y-auto' : ''"
            :style="view.panelStyle"
            @keydown="controller.panelKeydown"
        >
            <!-- The entries: `MenuItem`, `MenuGroup`, `MenuSub` and `MenuSeparator`, or content of your own that calls `close`. -->
            <slot :close="controller.close" />
        </div>
    </Popover>
</template>
