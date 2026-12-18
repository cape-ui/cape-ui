<script setup>
import Icon from '../icons/Icon.vue';
import { ref } from 'vue';
import IconButton from '../actions/IconButton.vue';
import { createAppShell } from '../../core/layout/appShell.js';
import { useController } from '../composables/useController.js';
import { useTheme } from '../context/theme.js';
import { useTranslator } from '../context/translator.js';

/**
 * The frame of a page: a sticky header, a navigation column that becomes a drawer on small screens, the content, an
 * optional column beside it and a footer. The page scrolls as a whole; only the navigation scrolls on its own.
 */
const props = defineProps({
    /** Whether the navigation drawer of small screens is open. Set it to `false` after navigating. */
    navigationOpen: { type: Boolean, default: false },
});

const emit = defineEmits([
    /** The new value of `navigationOpen`, as the drawer opens or closes. */
    'update:navigationOpen',
]);

const { t } = useTranslator();
const sheetTheme = useTheme('sheet');

const drawer = ref(null);

const { controller, view } = useController(createAppShell, {
    read: () => props,
    emit,
    elements: { drawer: () => drawer.value },
});
</script>

<template>
    <div class="cape-app-shell flex min-h-dvh flex-col bg-white text-cape-neutral-900 [--cape-app-shell-header:3.5rem] dark:bg-cape-neutral-950 dark:text-cape-neutral-100">
        <header class="cape-app-shell__header sticky top-0 z-30 flex h-(--cape-app-shell-header) shrink-0 items-center gap-2 border-b border-cape-neutral-200 bg-white px-4 lg:px-6 dark:border-white/10 dark:bg-cape-neutral-950">
            <div v-if="$slots.sidebar" class="cape-app-shell__menu -ml-2 flex lg:hidden">
                <IconButton size="lg" :label="t('Open navigation')" aria-haspopup="dialog" :aria-expanded="view.open" @click="controller.setOpen(true)">
                    <Icon name="cape:solid:menu" />
                </IconButton>
            </div>
            <div class="min-w-0 flex-1">
                <!-- The content of the sticky header bar, after the menu button. -->
                <slot name="header" />
            </div>
        </header>

        <div class="cape-app-shell__body flex w-full flex-1">
            <aside
                v-if="$slots.sidebar"
                class="cape-app-shell__sidebar sticky top-(--cape-app-shell-header) hidden h-[calc(100dvh-var(--cape-app-shell-header))] w-64 shrink-0 slim-scrollbar overflow-y-auto overscroll-contain border-r border-cape-neutral-200 px-3 py-6 lg:block dark:border-white/10"
            >
                <!-- The navigation: a column on wide screens, a drawer behind the menu button on small ones; without it there is neither. -->
                <slot name="sidebar" />
            </aside>

            <main class="cape-app-shell__content min-w-0 flex-1 px-4 py-8 lg:px-10">
                <!-- The content of the page. -->
                <slot />
            </main>

            <aside
                v-if="$slots.aside"
                class="cape-app-shell__aside sticky top-(--cape-app-shell-header) hidden max-h-[calc(100dvh-var(--cape-app-shell-header))] w-64 shrink-0 self-start slim-scrollbar overflow-y-auto overscroll-contain py-8 pr-6 xl:block"
            >
                <!-- A column beside the content that stays in view while it scrolls, shown on wide windows only. -->
                <slot name="aside" />
            </aside>
        </div>

        <div v-if="$slots.footer" class="cape-app-shell__footer">
            <!-- The footer of the page, under content and columns. -->
            <slot name="footer" />
        </div>

        <template v-if="$slots.sidebar">
            <Transition name="cape-app-shell-backdrop">
                <div
                    v-if="view.open"
                    class="cape-app-shell__backdrop fixed inset-0 bg-cape-neutral-900/50 lg:hidden dark:bg-black/60"
                    :style="{ zIndex: view.layer }"
                    @click="controller.setOpen(false)"
                ></div>
            </Transition>
            <Transition name="cape-app-shell-drawer" @after-leave="controller.releaseOverlay">
                <div
                    v-if="view.open"
                    ref="drawer"
                    role="dialog"
                    aria-modal="true"
                    tabindex="-1"
                    :aria-label="t('Navigation')"
                    class="cape-app-shell__drawer fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col focus:outline-none lg:hidden"
                    :class="sheetTheme.surface"
                    :style="{ zIndex: view.layer }"
                >
                    <div class="flex h-(--cape-app-shell-header) shrink-0 items-center justify-end px-2">
                        <IconButton size="lg" :label="t('Close navigation')" @click="controller.setOpen(false)">
                            <Icon name="cape:solid:x-mark" />
                        </IconButton>
                    </div>
                    <div class="min-h-0 flex-1 slim-scrollbar overflow-y-auto overscroll-contain px-3 pb-6">
                        <slot name="sidebar" />
                    </div>
                </div>
            </Transition>
        </template>
    </div>
</template>

<style scoped>
.cape-app-shell-backdrop-enter-active {
    transition: opacity 260ms ease-out;
}

.cape-app-shell-backdrop-leave-active {
    transition: opacity 200ms ease-in;
}

.cape-app-shell-backdrop-enter-from,
.cape-app-shell-backdrop-leave-to {
    opacity: 0;
}

.cape-app-shell-drawer-enter-active {
    transition: transform var(--cape-duration-panel) cubic-bezier(0.22, 1, 0.36, 1);
}

.cape-app-shell-drawer-leave-active {
    transition: transform 200ms ease-in;
}

.cape-app-shell-drawer-enter-from,
.cape-app-shell-drawer-leave-to {
    transform: translateX(-100%);
}
</style>
