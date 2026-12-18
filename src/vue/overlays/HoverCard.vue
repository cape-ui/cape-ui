<script setup>
import { ref } from 'vue';
import Popover from './Popover.vue';
import { createHoverCard } from '../../core/overlays/hoverCard.js';
import { useController } from '../composables/useController.js';

/**
 * A panel that opens while the pointer rests on its trigger — a preview, never an action. It waits `openDelay`
 * before it opens and `closeDelay` before it closes, so passing over the trigger does not flash it, and moving the
 * pointer from the trigger into the panel keeps it open. Touch has no hover, so it never opens there.
 */
defineOptions({ inheritAttrs: false });

const props = defineProps({
    /** Whether the card is open. Set it to open and close the card from outside as well; unset, the card keeps track on its own. */
    open: { type: Boolean, default: false },
    /** Milliseconds the pointer has to rest on the trigger before the card opens. */
    openDelay: { type: Number, default: 300 },
    /** Milliseconds the card stays after the pointer left, long enough to move from the trigger into the card. */
    closeDelay: { type: Number, default: 150 },
    /** The side of the trigger the card opens on. Allowed: bottom | top | left | right */
    side: { type: String, default: 'right' },
    /** How the card lines up with the trigger. Allowed: start | center | end. Unset, a card above or below follows where the trigger sits in the window; one beside it starts at the trigger's top. */
    align: { type: String, default: null },
    /** Distance in pixels between the trigger and the card. */
    offset: { type: Number, default: 8 },
    /** Width of the card in pixels. */
    width: { type: Number, default: 288 },
    /** Keeps the card closed, and closes it when it is open. */
    disabled: { type: Boolean, default: false },
});

const emit = defineEmits([
    /** The new value of `open`, each time the card opens or closes. */
    'update:open',
]);

const anchor = ref(null);

const { controller, view } = useController(createHoverCard, {
    read: () => props,
    emit,
});
</script>

<template>
    <span ref="anchor" class="cape-hover-card inline-flex" v-bind="$attrs" @pointerenter="controller.enter" @pointerleave="controller.leave">
        <!-- The trigger: what the pointer rests on to open the card. -->
        <slot />
    </span>
    <Popover :anchor="anchor" :open="view.shown" :side="side" :align="align" :offset="offset" :width="width" :backdrop="false">
        <div class="cape-hover-card__panel" @pointerenter="controller.enter" @pointerleave="controller.leave">
            <!-- What the card shows. -->
            <slot name="content" />
        </div>
    </Popover>
</template>
