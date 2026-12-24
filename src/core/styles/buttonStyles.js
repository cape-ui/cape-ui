/*
 * The class tables behind Button. A theme replaces or extends any of them through
 * `theme.button`; a component never spells these classes itself.
 */

export const BUTTON_SIZES = {
    xs: {
        box: 'h-cape-control-2xs gap-1 px-2 text-xs',
        splitAction: 'h-cape-control-2xs gap-1 pl-2 pr-1.5 text-xs',
        splitMenu: 'h-cape-control-2xs w-5 text-xs',
        glyph: 'h-3 w-3',
        chevron: 'h-3 w-3',
    },
    sm: {
        box: 'h-cape-control-xs gap-1.5 px-3 text-xs',
        splitAction: 'h-cape-control-xs gap-1.5 pl-3 pr-2 text-xs',
        splitMenu: 'h-cape-control-xs w-6 text-xs',
        glyph: 'h-3.5 w-3.5',
        chevron: 'h-3 w-3',
    },
    md: {
        box: 'h-cape-control gap-1.5 px-3.5 text-sm',
        splitAction: 'h-cape-control gap-1.5 pl-3.5 pr-2.5 text-sm',
        splitMenu: 'h-cape-control w-7 text-sm',
        glyph: 'h-4 w-4',
        chevron: 'h-3.5 w-3.5',
    },
    lg: {
        box: 'h-cape-control-lg gap-2 px-5 text-sm',
        splitAction: 'h-cape-control-lg gap-2 pl-5 pr-3 text-sm',
        splitMenu: 'h-cape-control-lg w-8 text-sm',
        glyph: 'h-4 w-4',
        chevron: 'h-4 w-4',
    },
};

export const BUTTON_VARIANTS = {
    cta: 'bg-cape-primary-600 text-white font-medium shadow-sm hover:bg-cape-primary-500 focus-visible:ring-cape-primary-500',
    primary: 'bg-cape-primary-100 text-cape-primary-800 font-medium hover:bg-cape-primary-200 focus-visible:ring-cape-primary-500 dark:bg-cape-primary-500/15 dark:text-cape-primary-200 dark:hover:bg-cape-primary-500/25',
    secondary: 'bg-cape-neutral-100 text-cape-neutral-700 font-medium hover:bg-cape-neutral-200 focus-visible:ring-cape-neutral-500 dark:bg-(--cape-quiet-fill,var(--color-cape-neutral-800)) dark:text-cape-neutral-200 dark:hover:bg-(--cape-quiet-fill-hover,var(--color-cape-neutral-700))',
    outlined: 'bg-transparent text-cape-neutral-700 font-medium inset-ring inset-ring-cape-neutral-200 hover:bg-cape-neutral-100 focus-visible:ring-cape-neutral-500 dark:text-cape-neutral-200 dark:inset-ring-white/10 dark:hover:bg-white/5',
    ghost: 'bg-transparent text-cape-neutral-600 font-medium hover:bg-cape-neutral-100 hover:text-cape-neutral-900 focus-visible:ring-cape-neutral-500 dark:text-cape-neutral-300 dark:hover:bg-white/5 dark:hover:text-cape-neutral-100',
    danger: 'bg-cape-danger-600 text-white font-medium shadow-sm hover:bg-cape-danger-500 focus-visible:ring-cape-danger-500',
};

/** A split button draws its frame and its divider per variant; its halves wear the variant itself unless `half` names another look. */
/*
 * In the dark the grey fills are one step lighter than the page or card they stand on. A floating panel is
 * already that step, so it sets `--cape-quiet-fill` and what is grey inside it turns one step lighter again.
 */

export const BUTTON_SPLIT = {
    frame: {
        cta: 'shadow-sm',
        primary: '',
        secondary: '',
        outlined: 'inset-ring inset-ring-cape-neutral-200 dark:inset-ring-white/10',
        ghost: '',
        danger: 'shadow-sm',
    },
    half: {
        outlined: 'bg-transparent text-cape-neutral-700 font-medium hover:bg-cape-neutral-100 focus-visible:ring-cape-neutral-500 dark:text-cape-neutral-200 dark:hover:bg-white/5',
    },
    divider: {
        cta: 'bg-white/15',
        primary: 'bg-cape-primary-800/10 dark:bg-cape-primary-200/10',
        secondary: 'bg-cape-neutral-300/60 dark:bg-white/5',
        outlined: 'bg-cape-neutral-200/70 dark:bg-white/5',
        ghost: 'bg-cape-neutral-200/70 dark:bg-white/5',
        danger: 'bg-white/15',
    },
};

export const ICON_BUTTON_BOXES = {
    xs: 'h-cape-control-2xs w-cape-control-2xs',
    sm: 'h-cape-control-xs w-cape-control-xs',
    md: 'h-cape-control-sm w-cape-control-sm',
    lg: 'h-cape-control w-cape-control',
    xl: 'h-cape-control-lg w-cape-control-lg',
};

export const ICON_BUTTON_GLYPHS = { xs: 'h-4 w-4', sm: 'h-4 w-4', md: 'h-4 w-4', lg: 'h-5 w-5', xl: 'h-6 w-6' };

export const ICON_BUTTON_VARIANTS = {
    quiet: 'text-cape-neutral-500 hover:bg-cape-neutral-100 hover:text-cape-neutral-700 active:bg-cape-neutral-200 dark:text-cape-neutral-400 dark:hover:bg-white/5 dark:hover:text-cape-neutral-200 dark:active:bg-white/15',
    secondary: 'bg-cape-neutral-100 text-cape-neutral-700 hover:bg-cape-neutral-200 active:bg-cape-neutral-300 dark:bg-(--cape-quiet-fill,var(--color-cape-neutral-800)) dark:text-cape-neutral-200 dark:hover:bg-(--cape-quiet-fill-hover,var(--color-cape-neutral-700)) dark:active:bg-(--cape-quiet-fill-active,var(--color-cape-neutral-600))',
    primary: 'bg-cape-primary-100 text-cape-primary-800 hover:bg-cape-primary-200 active:bg-cape-primary-300 dark:bg-cape-primary-500/15 dark:text-cape-primary-200 dark:hover:bg-cape-primary-500/25 dark:active:bg-cape-primary-500/35',
    outlined: 'bg-transparent text-cape-neutral-700 inset-ring inset-ring-cape-neutral-200 hover:bg-cape-neutral-100 active:bg-cape-neutral-200 dark:text-cape-neutral-200 dark:inset-ring-white/10 dark:hover:bg-white/5 dark:active:bg-white/15',
    danger: 'text-cape-neutral-400 hover:bg-cape-danger-50 hover:text-cape-danger-600 active:bg-cape-danger-100 dark:hover:bg-cape-danger-500/15 dark:hover:text-cape-danger-400 dark:active:bg-cape-danger-500/25',
    active: 'bg-cape-primary-500/10 text-cape-primary-600 hover:bg-cape-primary-500/15 active:bg-cape-primary-500/25 dark:bg-cape-primary-500/15 dark:text-cape-primary-400 dark:hover:bg-cape-primary-500/25 dark:active:bg-cape-primary-500/35',
    /** No colour of its own — for a button whose hover tint is tied to whatever it sits in. */
    plain: '',
};

export const BADGE_VARIANTS = {
    neutral: 'bg-cape-neutral-100 text-cape-neutral-600 dark:bg-(--cape-quiet-fill,var(--color-cape-neutral-800)) dark:text-cape-neutral-300',
    primary: 'bg-cape-primary-100 text-cape-primary-800 dark:bg-cape-primary-500/15 dark:text-cape-primary-200',
    info: 'bg-cape-info-100 text-cape-info-700 dark:bg-cape-info-500/15 dark:text-cape-info-300',
    success: 'bg-cape-success-100 text-cape-success-700 dark:bg-cape-success-500/15 dark:text-cape-success-300',
    warning: 'bg-cape-warning-100 text-cape-warning-700 dark:bg-cape-warning-500/15 dark:text-cape-warning-300',
    danger: 'bg-cape-danger-100 text-cape-danger-700 dark:bg-cape-danger-500/15 dark:text-cape-danger-300',
    filled: 'bg-[color:var(--cape-badge-fill,var(--color-cape-primary-600))] text-[color:var(--cape-badge-ink,white)]',
};

export const BADGE_TINT =
    'bg-[color-mix(in_oklab,var(--cape-color)_14%,white)] text-[color-mix(in_oklab,var(--cape-color)_70%,black)] dark:bg-[color-mix(in_oklab,var(--cape-color)_18%,transparent)] dark:text-[color-mix(in_oklab,var(--cape-color)_55%,white)]';
