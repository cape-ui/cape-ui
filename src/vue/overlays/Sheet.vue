<script setup>
import Icon from '../icons/Icon.vue';
import { ref, watch } from 'vue';
import IconButton from '../actions/IconButton.vue';
import { createSheet } from '../../core/overlays/sheet.js';
import { useController } from '../composables/useController.js';
import { useTheme } from '../context/theme.js';

/**
 * A panel that rises from the bottom edge on a phone — a menu, a form or a whole screen — or slides in from the right
 * on a wide screen. Dragging a bottom sheet down, tapping the overlay or pressing Escape emits `close`.
 */
const props = defineProps({
    /** Shows the sheet while `true`. The sheet never closes itself; set this to `false` on `close`. */
    open: { type: Boolean, default: false },
    /** `bottom` · `right` */
    side: { type: String, default: 'bottom' },
    /** The width of a right sheet. */
    panelClass: { type: [String, Array], default: 'w-full max-w-md' },
    /** The heading of the sheet, also its accessible name. The `title` slot wins when both are set. */
    title: { type: String, default: '' },
    /** `sharp`, `compact`, `rounded` or `pill`. The panel leaves the page, so it cannot take the shape of the region it is opened from. */
    shape: { type: String, default: null },
    /** A smaller line under the title. */
    description: { type: String, default: '' },
    /** Takes the full height below the status bar instead of its content's. */
    full: { type: Boolean, default: false },
    /** Draws a line under the header and above the footer. */
    divided: { type: Boolean, default: false },
    /** Only the handle and header start a drag, so the content keeps every gesture. */
    handleOnly: { type: Boolean, default: false },
    /** Set, a close button ends the header; the text is its accessible name. */
    closeLabel: { type: String, default: '' },
    /** Classes of the content area, for a padding other than the default. */
    bodyClass: { type: [String, Array], default: 'px-4 pt-3' },
});

const emit = defineEmits([
    /** Asked to close: the overlay, Escape, the close button or dragging a bottom sheet down. Set `open` to `false` to close it. */
    'close',
]);

const theme = useTheme('sheet');

const panel = ref(null);
const body = ref(null);

const { controller, view } = useController(createSheet, {
    read: () => props,
    emit,
    elements: { panel: () => panel.value, body: () => body.value },
});

const divider = 'border-cape-neutral-200 dark:border-white/10';

watch(() => controller.observed(), () => controller.sync(), { immediate: true });
</script>

<template>
    <Teleport to="body">
        <Transition name="cape-sheet-overlay">
            <div v-if="open" class="cape-sheet__overlay fixed inset-0 bg-cape-neutral-900/50 dark:bg-black/60" :style="{ zIndex: view.layer }" @click="emit('close')"></div>
        </Transition>
        <Transition :name="view.fromRight ? 'cape-sheet-right' : 'cape-sheet'" @after-leave="controller.left">
            <div
                v-if="open"
                ref="panel"
                role="dialog"
                aria-modal="true"
                tabindex="-1"
                :aria-label="title || undefined"
                :shape="shape || undefined"
                class="cape-sheet fixed flex flex-col focus:outline-none"
                :class="[theme.surface, view.fromRight ? ['inset-y-0 right-0 h-full', panelClass] : ['inset-x-0 bottom-0 rounded-t-cape-card', full ? 'h-[calc(100dvh-max(1rem,env(safe-area-inset-top)))]' : 'max-h-[calc(100dvh-max(1rem,env(safe-area-inset-top)))]']]"
                :data-side="side"
                :style="view.panelStyle"
                :data-dragging="view.dragging || undefined"
                @pointermove="controller.pointerMove"
                @pointerup="controller.pointerUp"
                @pointercancel="controller.pointerUp"
                @click.capture="controller.clickCapture"
                @keydown="controller.keydown"
            >
                <div class="cape-sheet__grip shrink-0 touch-none" @pointerdown="controller.pointerDown($event, false)">
                    <span v-if="!view.fromRight" class="cape-sheet__handle mx-auto mt-2 block h-1.5 w-10 rounded-full bg-cape-neutral-300 dark:bg-white/20" aria-hidden="true"></span>
                    <div v-if="title || description || $slots.title || $slots.actions || closeLabel" class="cape-sheet__header flex items-center gap-3 px-4" :class="[view.fromRight ? 'min-h-16 py-3' : 'pt-2 pb-3', divided ? ['border-b', divider] : '']">
                        <div class="min-w-0 flex-1">
                            <!-- The heading of the sheet; wins over `title`. -->
                            <slot name="title">
                                <p class="cape-sheet__title truncate text-base font-semibold text-cape-neutral-900 dark:text-cape-neutral-100">{{ title }}</p>
                            </slot>
                            <p v-if="description" class="cape-sheet__description truncate text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ description }}</p>
                        </div>
                        <div v-if="$slots.actions" class="cape-sheet__actions flex shrink-0 items-center gap-2">
                            <!-- What acts on the content, in the header beside the title. -->
                            <slot name="actions" />
                        </div>
                        <IconButton v-if="closeLabel" :label="closeLabel" :tooltip="false" variant="quiet" @click="emit('close')">
                            <Icon name="cape:solid:x-mark" />
                        </IconButton>
                    </div>
                    <div v-else class="h-3"></div>
                </div>
                <div
                    ref="body"
                    class="cape-sheet__body min-h-0 flex-1 overflow-y-auto overscroll-contain"
                    :class="[bodyClass, view.bodyDrags ? 'touch-none' : '', $slots.footer || view.fromRight ? '' : 'pb-[max(1rem,env(safe-area-inset-bottom))]']"
                    @pointerdown="controller.pointerDown($event, true)"
                >
                    <!-- The content of the sheet: a menu, a form or a whole screen. -->
                    <slot />
                </div>
                <div v-if="$slots.footer" class="cape-sheet__footer flex shrink-0 items-center gap-3 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]" :class="divided ? ['border-t', divider] : ''">
                    <!-- The buttons at the bottom of the sheet. -->
                    <slot name="footer" />
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
/* The last layer: these rules win over the utilities beside them and lose to a plain rule of the application. */
@layer theme, base, components, utilities, cape;

@layer cape {
    .cape-sheet-overlay-enter-active {
        transition: opacity 260ms ease-out;
    }

    .cape-sheet-overlay-leave-active {
        transition: opacity 200ms ease-in;
    }

    .cape-sheet-overlay-enter-from,
    .cape-sheet-overlay-leave-to {
        opacity: 0;
    }

    .cape-sheet {
        transition: transform var(--cape-duration-panel) cubic-bezier(0.22, 1, 0.36, 1);
    }

    .cape-sheet-leave-active {
        transition: transform 200ms ease-in;
    }

    .cape-sheet-enter-active,
    .cape-sheet-right-enter-active {
        transition: transform var(--cape-duration-panel) cubic-bezier(0.22, 1, 0.36, 1);
    }

    .cape-sheet-right-leave-active {
        transition: transform 200ms ease-in;
    }

    .cape-sheet-enter-from,
    .cape-sheet-leave-to {
        transform: translateY(100%) !important;
    }

    .cape-sheet-right-enter-from,
    .cape-sheet-right-leave-to {
        transform: translateX(100%) !important;
    }
}
</style>
