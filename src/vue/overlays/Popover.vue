<script setup>
import { ref, watch } from 'vue';
import { createPopover } from '../../core/overlays/popover.js';
import { useController } from '../composables/useController.js';
import { useTheme } from '../context/theme.js';

const props = defineProps({
    /** What the panel hangs under: an element, a component, or anything with `getBoundingClientRect()`, such as a point. */
    anchor: { type: Object, default: null },
    /** Shows the panel while `true`. The panel never closes itself; set this to `false` on `close`. */
    open: { type: Boolean, default: false },
    /** `null` leaves the width to the panel's own classes, for a menu that grows with its longest entry. */
    width: { type: Number, default: 260 },
    /** Distance between the anchor's edge and the panel. */
    offset: { type: Number, default: 4 },
    /** The side of the anchor the panel opens on. Allowed: bottom | top | left | right */
    side: { type: String, default: 'bottom' },
    /** How the panel lines up with the anchor. Allowed: start | center | end. Unset, a panel above or below follows where the anchor sits in the window; one beside it starts at the anchor's top. */
    align: { type: String, default: null },
    /** Lets the panel open on the opposite side when the chosen one has no room. */
    flip: { type: Boolean, default: true },
    /** Covers the page with an invisible layer while open, so a click anywhere outside asks to close. Switch it off for a panel that must not block the page, such as a hover card. */
    backdrop: { type: Boolean, default: true },
    /** Room kept between the panel and the window, so it never touches the edge. */
    margin: { type: Number, default: 16 },
    /**
     * The lowest layer to render on. While open the panel also joins the overlay stack, so a
     * popover inside a modal lands above that modal without the caller knowing the modal's layer.
     */
    zIndex: { type: Number, default: 60 },
});

const emit = defineEmits([
    /** Asked to close: Escape, or a click beside the panel while `backdrop` is on. Set `open` to `false` to close it. */
    'close',
]);

const surface = useTheme('popover').surface;

const panel = ref(null);

const { controller, view } = useController(createPopover, {
    read: () => props,
    emit,
    elements: { anchor: () => props.anchor?.$el ?? props.anchor, panel: () => panel.value },
});

watch(() => controller.observed(), () => controller.sync(), { immediate: true });

defineExpose({ position: controller.position });
</script>

<template>
    <Teleport to="body">
        <!-- A click beside the panel means no, the same as Escape. -->
        <div v-if="open && backdrop" class="cape-popover__backdrop fixed inset-0" :style="{ zIndex: view.layer }" @click="emit('close')"></div>

        <div
            v-if="open"
            ref="panel"
            class="cape-popover fixed overflow-hidden rounded-cape-card"
            :class="surface"
            :style="view.panelStyle"
            @click.stop
        >
            <!-- The content of the panel. -->
            <slot />
        </div>
    </Teleport>
</template>
