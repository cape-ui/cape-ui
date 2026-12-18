<script setup>
/**
 * Joins the Buttons placed directly inside it into one strip: the ends keep the control radius,
 * the seams share a single hairline. Meant for `variant="outlined"` buttons of one size; put
 * anything that is not a Button (a hidden file input, a tooltip wrapper) outside the group.
 */
defineProps({
    /** The accessible name of the group, such as "Text alignment". */
    ariaLabel: { type: String, default: '' },
});
</script>

<template>
    <div
        role="group"
        :aria-label="ariaLabel || undefined"
        class="cape-button-group inline-flex items-center [&>*]:rounded-none [&>*:first-child]:rounded-l-cape-control [&>*:last-child]:rounded-r-cape-control [&>*+*]:-ml-px [&>*:focus-visible]:relative [&>*:focus-visible]:z-10 [&>*:hover]:relative [&>*:hover]:z-10"
    >
        <!-- The buttons to join, each one a direct child. -->
        <slot />
    </div>
</template>
