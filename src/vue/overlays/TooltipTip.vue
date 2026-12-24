<script setup>
import { ref } from 'vue';
import { useTheme } from '../context/theme.js';
import { useTeleportTarget } from '../context/teleportTarget.js';

defineProps({
    /** The view of a tooltip controller from the core. */
    view: { type: Object, required: true },
});

const tooltipTheme = useTheme('tooltip');
const teleportTarget = useTeleportTarget();
const element = ref(null);

defineExpose({ element });
</script>

<template>
    <Teleport v-if="view.ready" :to="teleportTarget">
        <transition name="tooltip-fade">
            <div
                v-if="view.open"
                ref="element"
                role="tooltip"
                class="cape-tooltip__tip pointer-events-none fixed z-[9999] max-w-xs rounded-cape-control px-2 py-1 text-xs font-medium leading-snug"
                :class="tooltipTheme.surface"
                :data-placement="view.side"
                :style="view.tipStyle"
            >
                <!-- What the tooltip says. -->
                <slot />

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
