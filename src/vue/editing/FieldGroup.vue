<script setup>
import { computed } from 'vue';
import FieldCaption from '../forms/FieldCaption.vue';
import { useTheme } from '../context/theme.js';
import { tintOf, tintStyle } from '../../core/theme/tint.js';

const props = defineProps({
    /** A small caption above the group. */
    label: { type: String, default: '' },
    /** A grey surface instead of a white one, for a group that stands on a white card. */
    muted: { type: Boolean, default: false },
    /** Tints the whole group as a status. Allowed: neutral | success | warning | danger. It wins over `muted`. */
    variant: { type: String, default: '' },
    /** A name from the theme's `fieldGroup.colors`, or any CSS colour. Takes the place of `variant`. */
    color: { type: String, default: null },
});

const theme = useTheme('fieldGroup');

const tint = computed(() => tintOf(theme, props.color));

const surfaceClass = computed(() => {
    if (tint.value) {
        return theme.tint;
    }

    if (props.variant && theme.variants[props.variant]) {
        return theme.variants[props.variant];
    }

    return props.muted ? theme.surfaces.muted : theme.surfaces.plain;
});
</script>

<template>
    <div class="cape-field-group" :data-variant="variant || undefined" :data-muted="muted || undefined">
        <p v-if="label" class="cape-field-group__label mb-1"><FieldCaption>{{ label }}</FieldCaption></p>

        <div
            class="cape-field-group__frame flex w-fit divide-x overflow-hidden rounded-cape-menu"
            :class="surfaceClass"
            :style="tintStyle(tint)"
        >
            <!-- The segments of the row: `FieldSegment`, `EditSegment` and `ChoiceSegment`. -->
            <slot />
        </div>
    </div>
</template>
