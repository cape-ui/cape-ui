<script setup>
/**
 * Text that a soft shine runs across while something is in progress — "Thinking …", "Loading the report …".
 */
defineProps({
    /** The text the shine runs across. */
    text: { type: String, required: true },
});
</script>

<template>
    <span class="cape-shimmer-text relative inline-block max-w-full truncate align-bottom text-cape-neutral-500 dark:text-cape-neutral-400">
        {{ text }}
        <span class="cape-shimmer-text__band pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden" aria-hidden="true">
            <span class="cape-shimmer-text__copy absolute inset-0 truncate text-cape-neutral-900 dark:text-white">{{ text }}</span>
        </span>
    </span>
</template>

<style scoped>
/* The last layer: these rules win over the utilities beside them and lose to a plain rule of the application. */
@layer theme, base, components, utilities, cape;

@layer cape {
    /* The band and the copy inside it move in opposite directions, so the copy stays on the text while only the band travels; both are transforms, so the shine never repaints the text. Fifteen steps a second look like a glide and cost half of what sixty do. */
    .cape-shimmer-text__band {
        mask-image: linear-gradient(90deg, transparent 35%, #000 50%, transparent 65%);
        animation: cape-shimmer-band 2s steps(30) infinite;
        will-change: transform;
    }

    .cape-shimmer-text__copy {
        animation: cape-shimmer-copy 2s steps(30) infinite;
        will-change: transform;
    }

    @keyframes cape-shimmer-band {
        from {
            transform: translateX(-65%);
        }
        to {
            transform: translateX(65%);
        }
    }

    @keyframes cape-shimmer-copy {
        from {
            transform: translateX(65%);
        }
        to {
            transform: translateX(-65%);
        }
    }
}
</style>
