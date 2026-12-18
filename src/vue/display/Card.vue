<script setup>
defineProps({
    /** Set, the whole card is a link to this address. */
    href: { type: String, default: '' },
    /** Says what a click on the card does or chooses, such as the name of the product. Set, the whole card is a button, for the keyboard and screen readers too; listen for `click`. Not needed with `href`. */
    label: { type: String, default: '' },
    /** Marks the card as the chosen one with a ring in the primary colour. */
    active: { type: Boolean, default: false },
    /** The outline darkens under the pointer. Turn off for a card that leads nowhere. */
    interactive: { type: Boolean, default: true },
});
</script>

<template>
    <component
        :is="href ? 'a' : 'div'"
        :href="href || undefined"
        class="cape-card card group flex flex-col overflow-hidden rounded-cape-card bg-white transition-all dark:bg-cape-neutral-900"
        :class="[
            label && !href ? 'relative cursor-pointer has-[>button:focus-visible]:outline-2 has-[>button:focus-visible]:outline-offset-2 has-[>button:focus-visible]:outline-cape-primary-500' : '',
            active ? 'ring-2 ring-cape-primary-500' : 'ring-1 ring-cape-neutral-200 dark:ring-white/10',
            interactive && !active ? 'hover:ring-cape-neutral-300 dark:hover:ring-white/20' : '',
        ]"
        :data-state="active ? 'active' : undefined"
        :data-interactive="interactive || undefined"
    >
        <!-- Takes the keyboard's click and lets it bubble to the card, so one listener hears both; the pointer passes through to what the card holds. -->
        <button v-if="label && !href" type="button" :aria-label="label" :aria-current="active || undefined" class="cape-card__control pointer-events-none absolute inset-0 opacity-0"></button>

        <!-- The picture area on top, usually a `CardMedia`; runs edge to edge. -->
        <slot name="media" />

        <div v-if="$slots.header" class="cape-card__header px-4 pt-3">
            <!-- The top line that names the card, above the body. -->
            <slot name="header" />
        </div>

        <div v-if="$slots.default" class="cape-card__body min-w-0 flex-1 px-4 py-3">
            <!-- The body of the card, between header and footer. -->
            <slot />
        </div>

        <div
            v-if="$slots.footer"
            class="cape-card__footer mt-auto border-t border-cape-neutral-100 px-4 py-2.5 dark:border-white/10"
        >
            <!-- A bottom row under a divider, such as a total or the one action. -->
            <slot name="footer" />
        </div>
    </component>
</template>
