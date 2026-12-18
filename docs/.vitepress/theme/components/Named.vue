<script setup>
defineProps({
    name: { type: String, required: true },
    off: { type: Boolean, default: false },
    wide: { type: Boolean, default: false },
    /** One line on when this one fits, under the name. */
    hint: { type: String, default: '' },
});
</script>

<template>
    <figure class="doc-named" :data-wide="wide ? '' : null">
        <div v-if="hint" class="doc-named__visual"><slot /></div>
        <slot v-else />
        <figcaption class="doc-named__caption">
            <span class="doc-named__name">{{ name }}</span>
            <span v-if="off" class="doc-named__off">off</span>
            <span v-if="hint" class="doc-named__hint">{{ hint }}</span>
        </figcaption>
    </figure>
</template>
