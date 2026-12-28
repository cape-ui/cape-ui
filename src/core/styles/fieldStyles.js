/*
 * Shared class strings for the input components. Every field renders identically
 * across views, and any drift is caught at the source instead of the callsite.
 */

/** Every field takes its corners from the control radius, which a radius level sets. */
const FIELD_RADIUS = 'rounded-cape-control';

export const FIELD_SIZES = {
    sm: 'h-cape-control-sm text-xs',
    md: 'h-cape-control text-sm',
    lg: 'h-cape-control-lg text-base',
};

export const TEXTAREA_SIZES = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
};

/*
 * In the dark a field is one step lighter than the page or card it stands on and turns dark while it has
 * the focus. A floating panel is already that step, so it sets `--cape-field-fill` and the fields inside it
 * turn one step lighter again, with `--cape-field-placeholder` keeping the grey text on them readable.
 */

/** The tone of the grey text an empty field shows, typed inputs and select triggers alike. */
export const FIELD_PLACEHOLDER = 'placeholder:text-cape-neutral-500 dark:placeholder:text-(color:--cape-field-placeholder,var(--color-cape-neutral-400))';

/**
 * The box every input draws: border, fill and focus ring. A theme replaces it through `field.base`.
 * The full width carries no specificity, so any width class of the caller wins over it.
 */
export const FIELD_BASE =
    'block [:where(&)]:w-full border border-cape-neutral-200 bg-white px-2.5 ' + FIELD_PLACEHOLDER + ' ' +
    'focus:border-cape-primary-500 focus:outline-none focus:ring-1 focus:ring-cape-primary-500 ' +
    'dark:border-white/10 dark:bg-(--cape-field-fill,var(--color-cape-neutral-800)) dark:focus:bg-cape-neutral-900 dark:text-cape-neutral-100';

/** The tone of every glyph a field draws beside its value: chevron, calendar, magnifier, unit. */
export const FIELD_GLYPH = 'text-cape-neutral-500 dark:text-cape-neutral-400';

export const FIELD_FRAME =
    'border border-cape-neutral-200 bg-white focus-within:border-cape-primary-500 focus-within:ring-1 focus-within:ring-cape-primary-500 ' +
    'dark:border-white/10 dark:bg-(--cape-field-fill,var(--color-cape-neutral-800)) dark:focus-within:bg-cape-neutral-900';

export const FIELD_FRAME_INVALID =
    'border border-cape-danger-400 bg-white focus-within:border-cape-danger-500 focus-within:ring-1 focus-within:ring-cape-danger-500 ' +
    'dark:border-cape-danger-500/60 dark:bg-(--cape-field-fill,var(--color-cape-neutral-800)) dark:focus-within:bg-cape-neutral-900';

/** Laid over the field's own box when it holds a wrong value: the border and focus ring turn red, whatever box a theme draws. */
export const FIELD_INVALID =
    'border-cape-danger-400! focus:border-cape-danger-500! focus:ring-1 focus:ring-cape-danger-500! dark:border-cape-danger-500/60!';

const DISABLED ='disabled:cursor-not-allowed disabled:opacity-60 disabled:bg-cape-neutral-50 disabled:text-cape-neutral-600 dark:disabled:bg-cape-neutral-800/60 dark:disabled:text-cape-neutral-300';

// The attribute, not :read-only — that pseudo-class also matches every select and button.
const READONLY = '[&[readonly]]:bg-cape-neutral-50 [&[readonly]]:text-cape-neutral-600 dark:[&[readonly]]:bg-cape-neutral-800/60 dark:[&[readonly]]:text-cape-neutral-300';

/**
 * `sizes` is the theme's table; the package's own applies when a caller passes none.
 *
 * @param {{ size?: string, align?: string, mono?: boolean, tabular?: boolean, extra?: string, base?: string, sizes?: Record<string, string> }} opts
 */
export function fieldClasses(opts = {}) {
    const sizes = opts.sizes ?? FIELD_SIZES;
    const size = sizes[opts.size ?? 'md'] ?? sizes.md ?? FIELD_SIZES.md;

    return [
        opts.base ?? FIELD_BASE,
        FIELD_RADIUS,
        size,
        opts.align === 'right' ? 'text-right' : opts.align === 'center' ? 'text-center' : 'text-left',
        opts.mono ? 'font-mono' : '',
        opts.tabular ? 'tabular-nums' : '',
        DISABLED,
        READONLY,
        opts.extra ?? '',
    ]
        .filter(Boolean)
        .join(' ');
}

/**
 * @param {{ size?: string, mono?: boolean, extra?: string, base?: string, sizes?: Record<string, string> }} opts
 */
export function textareaClasses(opts = {}) {
    const sizes = opts.sizes ?? TEXTAREA_SIZES;
    const size = sizes[opts.size ?? 'md'] ?? sizes.md ?? TEXTAREA_SIZES.md;

    return [
        opts.base ?? FIELD_BASE,
        'py-2',
        'rounded-cape-block',
        size,
        opts.mono ? 'font-mono' : '',
        DISABLED,
        READONLY,
        opts.extra ?? '',
    ]
        .filter(Boolean)
        .join(' ');
}
