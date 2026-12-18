<script setup>
import Button from '../actions/Button.vue';
import Icon from '../icons/Icon.vue';
import { useToast } from './toasts.js';
import { useTheme } from '../context/theme.js';
import { useTranslator } from '../context/translator.js';
import { tintOf, tintStyle } from '../../core/theme/tint.js';

const props = defineProps({
    /** The name of the button that takes a notice away. Empty, it is `Close` through the translator. */
    closeLabel: { type: String, default: '' },
});

const { t } = useTranslator();
const toasts = useToast();
const theme = useTheme('toast');

const SURFACE = theme.surface;

const GLYPHS = {
    neutral: 'cape:outline:information-circle',
    info: 'cape:outline:information-circle',
    success: 'cape:outline:check-circle',
    warning: 'cape:outline:exclamation-triangle',
    danger: 'cape:outline:exclamation-circle',
};

function look(toast) {
    return tintOf(theme, toast.color) ? theme.tint : theme.variants[toast.variant] ?? theme.variants.neutral;
}
</script>

<template>
    <Teleport to="body">
        <div class="cape-toasts pointer-events-none fixed inset-x-0 top-4 z-[80] flex flex-col items-end gap-2 px-4 sm:left-auto sm:right-4 sm:px-0">
            <TransitionGroup
                enter-active-class="transition duration-[180ms] ease-out"
                enter-from-class="translate-x-4 opacity-0"
                leave-active-class="transition duration-[160ms] ease-in"
                leave-to-class="translate-x-4 opacity-0"
                move-class="transition duration-200"
            >
                <div
                    v-for="toast in toasts.items.value"
                    :key="toast.id"
                    class="cape-toast pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-cape-menu py-3 pl-5 pr-3"
                    :class="SURFACE"
                    :data-variant="toast.variant"
                    :style="tintStyle(tintOf(theme, toast.color))"
                    role="status"
                    aria-live="polite"
                >
                    <!--
                        The rail says what kind of message this is. Rounded on the outside by the
                        card it sits in, square on the inside, so it reads as a marked edge rather
                        than a border.
                    -->
                    <span class="cape-toast__rail absolute inset-y-0 left-0 w-1" :class="look(toast).rail"></span>

                    <div class="flex items-start gap-2.5">
                        <Icon
                            :name="GLYPHS[toast.variant] ?? GLYPHS.neutral"
                            class="cape-toast__icon h-5 w-5 shrink-0"
                            :class="look(toast).accent"
                            stroke-width="1.6"
                        />

                        <div class="min-w-0 flex-1">
                            <p v-if="toast.title" class="cape-toast__title text-sm font-semibold leading-5 text-cape-neutral-900 dark:text-white">{{ toast.title }}</p>
                            <p class="cape-toast__message text-sm leading-5 text-cape-neutral-700 dark:text-cape-neutral-300">{{ toast.message }}</p>
                            <div v-if="toast.action" class="mt-2 flex justify-end">
                                <Button variant="secondary" size="xs" class="cape-toast__action" @click="toasts.act(toast.id)">{{ toast.action.label }}</Button>
                            </div>
                        </div>

                        <button
                            type="button"
                            :aria-label="closeLabel || t('Close')"
                            class="cape-toast__close touch-target flex h-5 w-5 shrink-0 items-center justify-center text-cape-neutral-400 transition hover:text-cape-neutral-600 dark:hover:text-cape-neutral-200"
                            @click="toasts.dismiss(toast.id)"
                        >
                            <Icon name="cape:solid:x-mark" class="h-4 w-4" />
                        </button>
                    </div>

                    <!-- How much of its time is left, quietly, so a message that goes is no surprise. -->
                    <span
                        v-if="toast.duration > 0"
                        class="cape-toast__timer toast-timer absolute inset-x-0 bottom-0 h-px origin-left bg-cape-neutral-300 dark:bg-white/20"
                        :style="{ animationDuration: `${toast.duration}ms` }"
                    ></span>
                </div>
            </TransitionGroup>
        </div>
    </Teleport>
</template>

<style scoped>
@keyframes toast-timer {
    from {
        transform: scaleX(1);
    }
    to {
        transform: scaleX(0);
    }
}

.toast-timer {
    animation-name: toast-timer;
    animation-timing-function: linear;
    animation-fill-mode: forwards;
}

@media (prefers-reduced-motion: reduce) {
    .toast-timer {
        animation: none;
    }
}
</style>
