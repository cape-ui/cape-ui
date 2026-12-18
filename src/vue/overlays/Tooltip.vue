<script>
import { trackInputModality } from '../../core/overlays/inputModality.js';

trackInputModality();
</script>

<script setup>
import { ref } from 'vue';
import { createTooltip } from '../../core/overlays/tooltip.js';
import { useController } from '../composables/useController.js';
import { useTheme } from '../context/theme.js';
import { useTeleportTarget } from '../context/teleportTarget.js';

defineOptions({ inheritAttrs: false });

const props = defineProps({
    /** The text of the tooltip. Empty shows none. */
    text: { type: String, default: '' },
    /** The side of the wrapped element the tooltip stands on. Allowed: top | bottom | left | right. Top and bottom swap when there is no room. */
    placement: { type: String, default: 'top' },
    /** Milliseconds between the pointer arriving and the tooltip showing. */
    delay: { type: Number, default: 80 },
});

const tooltipTheme = useTheme('tooltip');
const teleportTarget = useTeleportTarget();

const triggerRef = ref(null);
const tipRef = ref(null);

const { controller, view } = useController(createTooltip, {
    read: () => props,
    elements: { trigger: () => triggerRef.value, tip: () => tipRef.value },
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

    <Teleport v-if="view.ready" :to="teleportTarget">
        <transition name="tooltip-fade">
            <div
                v-if="view.open"
                ref="tipRef"
                role="tooltip"
                class="cape-tooltip__tip pointer-events-none fixed z-[9999] max-w-xs rounded-cape-control px-2 py-1 text-xs font-medium leading-snug"
                :class="tooltipTheme.surface"
                :data-placement="view.side"
                :style="view.tipStyle"
            >
                {{ text }}

                <!-- A square on its corner: two of its sides show, which is the point. -->
                <span
                    aria-hidden="true"
                    class="cape-tooltip__arrow absolute h-2 w-2 rotate-45"
                    :class="tooltipTheme.arrow"
                    :style="view.arrowStyle"
                ></span>
            </div>
        </transition>
    </Teleport>
</template>

<style scoped>
.tooltip-fade-enter-active,
.tooltip-fade-leave-active {
    transition: opacity var(--cape-duration-tooltip) ease;
}

.tooltip-fade-enter-from,
.tooltip-fade-leave-to {
    opacity: 0;
}
</style>
