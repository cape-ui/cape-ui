/**
 * The looks a select trigger can take: `field` is a plain form control, `filter` takes the
 * primary colour while a value is set. A variant is the styling alone: height and type size come
 * from the field sizes, the corners from the control radius.
 * Every select component draws from this one map, so a set value reads the same everywhere.
 */
import { FIELD_GLYPH } from './fieldStyles.js';

const FOCUS = 'focus-within:border-cape-primary-500 focus-within:ring-1 focus-within:ring-cape-primary-500';

export const SELECT_VARIANTS = {
    field: {
        base: `flex items-center rounded-cape-control border pl-2.5 pr-1 transition-colors ${FOCUS}`,
        on: 'border-cape-neutral-200 bg-white text-cape-neutral-900 hover:bg-cape-neutral-50 dark:border-white/10 dark:bg-(--cape-field-fill,var(--color-cape-neutral-800)) dark:text-cape-neutral-100 dark:hover:bg-[var(--cape-field-fill-hover,color-mix(in_oklab,var(--color-cape-neutral-700)_60%,transparent))] dark:focus-within:bg-cape-neutral-900',
        off: 'border-cape-neutral-200 bg-white text-cape-neutral-500 hover:bg-cape-neutral-50 dark:border-white/10 dark:bg-(--cape-field-fill,var(--color-cape-neutral-800)) dark:text-(color:--cape-field-placeholder,var(--color-cape-neutral-400)) dark:hover:bg-[var(--cape-field-fill-hover,color-mix(in_oklab,var(--color-cape-neutral-700)_60%,transparent))] dark:focus-within:bg-cape-neutral-900',
        clear: 'hover:bg-cape-neutral-100 dark:hover:bg-white/10',
        glyph: FIELD_GLYPH,
        label: 'truncate',
    },
    filter: {
        base: `flex items-center rounded-cape-control border pl-2.5 pr-1 transition-colors ${FOCUS}`,
        on: 'border-cape-primary-200 bg-cape-primary-50 text-cape-primary-800 dark:border-cape-primary-500/30 dark:bg-cape-primary-500/15 dark:text-cape-primary-200',
        off: 'border-cape-neutral-200 bg-white text-cape-neutral-700 hover:bg-cape-neutral-50 dark:border-white/10 dark:bg-cape-neutral-900 dark:text-cape-neutral-200 dark:hover:bg-white/5',
        clear: 'hover:bg-cape-primary-200/60 dark:hover:bg-cape-primary-500/25',
        glyph: 'opacity-50',
        label: 'max-w-[12rem] truncate',
    },
};

/** `variants` is the theme's table; the package's own applies when a caller passes none. */
export function selectVariant(variant, fallback = 'field', variants = SELECT_VARIANTS) {
    return variants[variant] ?? variants[fallback] ?? SELECT_VARIANTS[fallback];
}
