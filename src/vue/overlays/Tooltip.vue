<script>
import { trackInputModality } from '../../core/overlays/inputModality.js';

trackInputModality();
</script>

<script setup>
import { ref } from 'vue';
import { createTooltip } from '../../core/overlays/tooltip.js';
import { useController } from '../composables/useController.js';
import TooltipTip from './TooltipTip.vue';

defineOptions({ inheritAttrs: false });

const props = defineProps({
    /** The text of the tooltip. Empty shows none. */
    text: { type: String, default: '' },
    /** The side of the wrapped element the tooltip stands on. Allowed: top | bottom | left | right. Top and bottom swap when there is no room. */
    placement: { type: String, default: 'top' },
    /** Milliseconds between the pointer arriving and the tooltip showing. */
    delay: { type: Number, default: 80 },
});

const triggerRef = ref(null);
const tipRef = ref(null);

const { controller, view } = useController(createTooltip, {
    read: () => props,
    elements: { trigger: () => triggerRef.value, tip: () => tipRef.value?.element },
});
</script>

<template>
    <span
        ref="triggerRef"
        v-bind="$attrs"
        class="cape-tooltip inline-flex"
        :data-state="view.state"
        @mouseenter="controller.mouseEnter"
        @mouseleave="controller.mouseLeave"
        @focusin="controller.focusIn"
        @focusout="controller.focusOut"
        @pointerdown="controller.pointerDown"
    >
        <!-- The element the tooltip belongs to: hovering or focusing it shows the tooltip. -->
        <slot />
    </span>

    <TooltipTip ref="tipRef" :view="view">{{ text }}</TooltipTip>
</template>
