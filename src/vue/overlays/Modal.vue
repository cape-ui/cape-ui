<script setup>
import Icon from '../icons/Icon.vue';
import { computed, ref, watch } from 'vue';
import IconButton from '../actions/IconButton.vue';
import { createModal, modalFills, modalPinsToTop } from '../../core/overlays/modal.js';
import { useController } from '../composables/useController.js';
import { useTheme } from '../context/theme.js';
import { useTranslator } from '../context/translator.js';

const { t } = useTranslator();

const props = defineProps({
    /** Shows the modal while `true`. The modal never closes itself; set this to `false` on `close`. */
    open: { type: Boolean, default: false },
    /** The heading in the bar at the top. The `title` slot wins when both are set; without either there is no bar. */
    title: { type: String, default: '' },
    /** `sm` … `full`; the theme decides when unset. */
    size: { type: String, default: null },
    /** `sharp`, `compact`, `rounded` or `pill`. The panel leaves the page, so it cannot take the shape of the region it is opened from. */
    shape: { type: String, default: null },
    /** `auto` centres a panel taller than half the window and pins a shorter one near the top; `center` and `top` force either. */
    align: { type: String, default: 'auto' },
    /** Shows the close button. Switched off, there is no button and neither Escape nor a click beside the panel asks to close. */
    closable: { type: Boolean, default: true },
    /** A click beside the panel asks to close. */
    closeOnBackdrop: { type: Boolean, default: true },
    /** The Escape key asks to close. */
    closeOnEscape: { type: Boolean, default: true },
    /** The accessible name and tooltip of the close button. */
    closeLabel: { type: String, default: '' },
});

const emit = defineEmits([
    /** Asked to close: the close button, Escape or a click beside the panel, as `closable`, `close-on-escape` and `close-on-backdrop` allow. Set `open` to `false` to close it. */
    'close',
]);

const theme = useTheme('modal');

const panel = ref(null);

const { controller, view } = useController(createModal, {
    read: () => props,
    emit,
    elements: { panel: () => panel.value },
});

const resolvedSize = computed(() => props.size ?? theme.size ?? 'md');
const sizeClass = computed(() => theme.sizes[resolvedSize.value] ?? theme.sizes.md);
const fills = computed(() => modalFills(resolvedSize.value));
const pinnedToTop = computed(() => modalPinsToTop({ align: props.align, fills: fills.value, tall: view.value.tall }));

watch(() => controller.observed(), () => controller.sync(), { immediate: true });
</script>

<template>
    <Teleport to="body">
        <Transition name="cape-modal-fade" @after-leave="controller.left">
            <div
                v-if="open"
                class="cape-modal fixed inset-0 flex justify-center bg-cape-neutral-900/60 p-4 backdrop-blur-[2px] dark:bg-black/70"
                :class="pinnedToTop ? 'items-start pt-[10vh]' : 'items-center'"
                :data-size="resolvedSize"
                :style="view.overlayStyle"
                @pointerdown="controller.backdropPointerdown"
                @click="controller.backdropClick"
                @keydown="controller.keydown"
            >
            <div
                ref="panel"
                tabindex="-1"
                role="dialog"
                aria-modal="true"
                :shape="shape || undefined"
                class="cape-modal__panel cape-modal-fade-panel relative flex w-full flex-col overflow-hidden rounded-cape-card focus:outline-none"
                :class="[theme.surface, sizeClass, fills ? 'h-full' : 'max-h-full']"
            >
                <!-- Without a title there is no bar to hang the close button in; it floats instead. -->
                <div v-if="title || $slots.title" class="cape-modal__header flex shrink-0 items-center gap-4 border-b px-4 py-2" :class="theme.divider">
                    <div class="min-w-0 flex-1">
                        <!-- The heading in the bar at the top; wins over `title`. -->
                        <slot name="title">
                            <p class="cape-modal__title truncate text-sm font-semibold text-cape-neutral-900 dark:text-cape-neutral-100">{{ title }}</p>
                        </slot>
                    </div>

                    <!-- The bar has the room, so what acts on the content sits beside its name. -->
                    <div v-if="$slots.actions" class="cape-modal__actions flex shrink-0 items-center gap-2">
                        <!-- What acts on the content, in the title bar beside the close button. -->
                        <slot name="actions" />
                    </div>

                    <IconButton
                        v-if="closable"
                        size="sm"
                        variant="quiet"
                        :label="closeLabel || t('Close')"
                        :tooltip="false"
                        @click="controller.close"
                    >
                        <Icon name="cape:solid:x-mark" class="h-4 w-4" />
                    </IconButton>
                </div>

                <span v-else-if="closable" class="cape-modal__close absolute right-2 top-2 z-10">
                    <IconButton
                        size="sm"
                        variant="quiet"
                        :label="closeLabel || t('Close')"
                        :tooltip="false"
                        @click="controller.close"
                    >
                        <Icon name="cape:solid:x-mark" class="h-4 w-4" />
                    </IconButton>
                </span>

                <div class="cape-modal__body min-h-0 flex-1" :class="fills ? 'overflow-hidden' : 'overflow-y-auto p-5'">
                    <!-- The content of the modal. -->
                    <slot />
                </div>

                <div v-if="$slots.footer" class="cape-modal__footer flex shrink-0 justify-end gap-2 border-t px-4 py-3" :class="theme.divider">
                    <!-- The buttons at the bottom, aligned right. -->
                    <slot name="footer" />
                </div>
            </div>
            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
/* The panel rises into place and drops back out; what appears must also disappear. */
.cape-modal-fade-enter-active {
    transition: opacity 260ms ease-out;
}

.cape-modal-fade-leave-active {
    transition: opacity 160ms ease-in;
}

.cape-modal-fade-enter-from,
.cape-modal-fade-leave-to {
    opacity: 0;
}

.cape-modal-fade-enter-active .cape-modal-fade-panel {
    transition:
        transform var(--cape-duration-panel) cubic-bezier(0.22, 1, 0.36, 1),
        opacity 260ms ease-out;
}

.cape-modal-fade-leave-active .cape-modal-fade-panel {
    transition:
        transform 160ms ease-in,
        opacity 160ms ease-in;
}

.cape-modal-fade-enter-from .cape-modal-fade-panel,
.cape-modal-fade-leave-to .cape-modal-fade-panel {
    opacity: 0;
    transform: scale(0.96) translateY(10px);
}

@media (prefers-reduced-motion: reduce) {
    .cape-modal-fade-enter-active,
    .cape-modal-fade-leave-active,
    .cape-modal-fade-enter-active .cape-modal-fade-panel,
    .cape-modal-fade-leave-active .cape-modal-fade-panel {
        transition-duration: 1ms;
    }

    .cape-modal-fade-enter-from .cape-modal-fade-panel,
    .cape-modal-fade-leave-to .cape-modal-fade-panel {
        transform: none;
    }
}
</style>
