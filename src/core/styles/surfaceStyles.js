/*
 * The class tables behind the surfaces and small components — modal, toast, option strip, switch,
 * field group, list item, menu item, edit button. A theme replaces or extends any of them
 * through its section of the theme object.
 */

export const MODAL_SIZES = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-5xl',
    xl: 'max-w-[1800px]',
    full: 'max-w-none',
};

export const TOAST_SURFACE = 'bg-white shadow-lg ring-1 ring-cape-neutral-200 dark:bg-cape-neutral-900 dark:ring-white/10';

/** The floating panels: what lifts a popover, the list of a select and a modal off the page. */
export const POPOVER_SURFACE = 'bg-white text-cape-neutral-900 shadow-2xl ring-1 ring-cape-neutral-200 dark:bg-cape-neutral-800 dark:text-cape-neutral-100 dark:ring-white/10 dark:[--cape-quiet-fill:var(--color-cape-neutral-700)] dark:[--cape-quiet-fill-hover:var(--color-cape-neutral-600)] dark:[--cape-quiet-fill-active:var(--color-cape-neutral-500)] dark:[--cape-field-fill:var(--color-cape-neutral-700)] dark:[--cape-field-fill-hover:var(--color-cape-neutral-600)] dark:[--cape-field-placeholder:var(--color-cape-neutral-300)]';

export const MODAL_SURFACE = 'bg-white text-cape-neutral-900 shadow-2xl ring-1 ring-cape-neutral-200 dark:bg-cape-neutral-900 dark:text-cape-neutral-100 dark:ring-white/10';

export const SHEET_SURFACE = 'bg-white text-cape-neutral-900 shadow-2xl ring-1 ring-cape-neutral-200 dark:bg-cape-neutral-900 dark:text-cape-neutral-100 dark:ring-white/10';

export const CHAT_PROMPT_SURFACE = 'rounded-cape-card bg-white p-1.5 ring-1 ring-cape-neutral-200 dark:bg-cape-neutral-900 dark:ring-white/10';

export const CHAT_PROMPT_FIELD = 'text-cape-neutral-900 placeholder:text-cape-neutral-500 dark:text-white dark:placeholder:text-cape-neutral-400';

export const MODAL_DIVIDER = 'border-cape-neutral-200 dark:border-white/10';

/** A badge is lower than twice the default control radius, so it stays a pill until a shape says otherwise. */
export const BADGE_BASE = 'rounded-cape-control font-medium';

export const BADGE_SIZES = {
    sm: { box: 'px-1.5 py-px text-[0.6875rem]', icon: 'h-3 w-3' },
    md: { box: 'px-2 py-0.5 text-xs', icon: 'h-3.5 w-3.5' },
    lg: { box: 'px-2.5 py-1 text-sm', icon: 'h-4 w-4' },
};

/** The box of a checkbox and a radio, marked and not. */
export const CHOICE_BOXES = {
    on: 'border-cape-primary-600 bg-cape-primary-600 dark:border-cape-primary-500 dark:bg-cape-primary-500',
    off: 'border-cape-neutral-400 bg-transparent dark:border-cape-neutral-500',
};

export const CHOICE_RING = 'border-cape-primary-600 dark:border-cape-primary-500';

export const FILE_FIELD_ZONES = {
    idle: 'border-cape-neutral-300 bg-white hover:border-cape-primary-500 hover:bg-cape-primary-50/40 dark:border-white/15 dark:bg-cape-neutral-950 dark:hover:border-cape-primary-400 dark:hover:bg-cape-primary-500/10',
    dragging: 'border-cape-primary-500 bg-cape-primary-50 dark:border-cape-primary-400 dark:bg-cape-primary-500/10',
};

export const SKELETON_SURFACE = 'animate-pulse bg-cape-neutral-200 dark:bg-white/10';

export const TOOLTIP_SURFACE = 'bg-cape-neutral-900 text-white shadow-lg ring-1 ring-white/10 dark:bg-cape-neutral-700 dark:ring-white/10';

export const TOOLTIP_ARROW = 'bg-cape-neutral-900 dark:bg-cape-neutral-700';

/** The status colour appears in the rail down the left edge and in the icon, nowhere else. */
export const TOAST_VARIANTS = {
    neutral: { rail: 'bg-cape-neutral-400 dark:bg-cape-neutral-500', accent: 'text-cape-neutral-400 dark:text-cape-neutral-500' },
    info: { rail: 'bg-cape-info-500', accent: 'text-cape-info-500' },
    success: { rail: 'bg-cape-success-500', accent: 'text-cape-success-500' },
    warning: { rail: 'bg-cape-warning-500', accent: 'text-cape-warning-500' },
    danger: { rail: 'bg-cape-danger-500', accent: 'text-cape-danger-500' },
};

export const TOAST_TINT = { rail: '[background:var(--cape-color)]', accent: 'text-(--cape-color)' };

export const OPTION_STRIP_FRAMES = {
    pills: 'inline-flex items-center gap-2',
    // A filled track needs no outline; the pill lifts off it by being lighter, not by a ring.
    segmented: 'inline-flex items-center gap-0.5 rounded-full bg-cape-neutral-100/60 p-px dark:bg-white/5',
};

// The frame is one pixel taller than its options on either side, so the surface never touches the track's edge.
export const OPTION_STRIP_SIZES = {
    md: { frame: 'h-cape-control-sm', option: 'h-cape-control-xs px-2.5', iconOnly: 'h-cape-control-xs px-2', glyph: 'h-4 w-4', count: 'min-w-5 px-1.5 text-xs/5' },
    sm: { frame: 'h-cape-control-xs', option: 'h-cape-control-2xs px-2', iconOnly: 'h-cape-control-2xs px-1.5', glyph: 'h-3.5 w-3.5', count: 'min-w-4 px-1 text-[0.625rem]/4' },
};

export const OPTION_STRIP_VARIANTS = {
    segmented: {
        base: 'relative z-10 inline-flex items-center gap-1.5 rounded-full text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cape-primary-500',
        on: 'font-semibold text-cape-neutral-900 dark:text-white',
        off: 'font-medium text-cape-neutral-500 hover:text-cape-neutral-700 dark:text-cape-neutral-400 dark:hover:text-cape-neutral-200',
        surface: 'bg-white shadow-sm dark:bg-cape-neutral-700 dark:shadow-none dark:ring-1 dark:ring-inset dark:ring-white/10',
        countOn: 'bg-cape-primary-500/10 text-cape-primary-700 dark:bg-cape-primary-500/20 dark:text-cape-primary-300',
        countOff: 'bg-cape-neutral-200/70 text-cape-neutral-500 dark:bg-white/10 dark:text-cape-neutral-400',
    },
    pills: {
        base: 'inline-flex items-center gap-1.5 rounded-full text-xs font-medium ring-1 ring-inset transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cape-primary-500',
        on: 'bg-cape-primary-500/10 text-cape-primary-700 ring-cape-primary-500/25 hover:bg-cape-primary-500/15 dark:text-cape-primary-300',
        off: 'bg-transparent text-cape-neutral-500 ring-cape-neutral-200 hover:bg-cape-neutral-50 hover:text-cape-neutral-700 dark:text-cape-neutral-400 dark:ring-white/10 dark:hover:bg-white/5 dark:hover:text-cape-neutral-200',
        countOn: 'bg-cape-primary-500/15 text-cape-primary-700 dark:bg-cape-primary-500/20 dark:text-cape-primary-300',
        countOff: 'bg-cape-neutral-100 text-cape-neutral-500 dark:bg-white/10 dark:text-cape-neutral-400',
    },
};

export const TABS_SIZES = {
    sm: { tab: 'gap-1 px-3 py-1.5 text-xs', glyph: 'h-3.5 w-3.5', count: 'px-1 text-[0.6875rem]', iconTab: 'gap-1 p-2 text-xs', iconGlyph: 'h-4 w-4', pill: 'h-cape-control-xs gap-1 px-2.5 text-xs' },
    md: { tab: 'gap-1.5 px-4 py-2.5 text-sm', glyph: 'h-4 w-4', count: 'px-1.5 py-0.5 text-xs', iconTab: 'gap-1.5 p-2.5 text-sm', iconGlyph: 'h-5 w-5', pill: 'h-cape-control-sm gap-1.5 px-3.5 text-sm' },
    lg: { tab: 'gap-2 px-5 py-3.5 text-base', glyph: 'h-5 w-5', count: 'px-2 py-0.5 text-sm', iconTab: 'gap-2 p-3 text-base', iconGlyph: 'h-6 w-6', pill: 'h-cape-control gap-2 px-4 text-base' },
};

const TABS_UNDERLINE = {
    strip: 'flex items-center gap-1 overflow-x-auto border-b border-cape-neutral-200 px-3 dark:border-white/10',
    tab: 'flex shrink-0 items-center whitespace-nowrap border-b-2 font-medium transition-colors focus-visible:-outline-offset-2',
    active: 'border-cape-primary-500 text-cape-primary-600 dark:text-cape-primary-400',
    inactive: 'border-transparent text-cape-neutral-500 hover:text-cape-neutral-700 dark:text-cape-neutral-400 dark:hover:text-cape-neutral-300',
    disabled: 'border-transparent text-cape-neutral-300 dark:text-cape-neutral-600',
    countActive: 'bg-cape-primary-100 text-cape-primary-700 dark:bg-cape-primary-500/20 dark:text-cape-primary-300',
    countInactive: 'bg-cape-neutral-100 text-cape-neutral-600 dark:bg-cape-neutral-800 dark:text-cape-neutral-400',
    badgeActive: 'bg-cape-primary-600 text-white dark:bg-cape-primary-500',
    badgeInactive: 'bg-cape-neutral-500 text-white dark:bg-cape-neutral-400 dark:text-cape-neutral-900',
};

/** The count of a tab that shows only its icon: a small badge on the corner of the icon. */
export const TABS_BADGE = 'pointer-events-none absolute flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[0.625rem] font-semibold leading-none tabular-nums';

/**
 * The strip and its tabs: `underline` draws a rule under the row and marks the active tab on it;
 * `tinted` is `underline` with a light fill in the primary colour behind the active tab; `faded`
 * lets that fill run out towards the top. `pill` stands every tab on the line as a rounded button with a
 * ripple, round when it shows only its icon; `button` names the icon button variant per state and
 * `pill` draws the button of a tab with a label.
 */
export const TABS_VARIANTS = {
    underline: TABS_UNDERLINE,
    tinted: {
        ...TABS_UNDERLINE,
        tab: `${TABS_UNDERLINE.tab} rounded-t-cape-control`,
        active: `${TABS_UNDERLINE.active} bg-cape-primary-500/10 dark:bg-cape-primary-400/15`,
        inactive: `${TABS_UNDERLINE.inactive} hover:bg-cape-neutral-100 dark:hover:bg-white/5`,
    },
    pill: {
        strip: TABS_UNDERLINE.strip.replace('gap-1', 'gap-2'),
        tab: 'relative flex shrink-0 items-center border-b-2 py-1 transition-colors',
        active: 'border-cape-primary-500',
        inactive: 'border-transparent',
        disabled: 'border-transparent',
        badgeActive: TABS_UNDERLINE.badgeActive,
        badgeInactive: TABS_UNDERLINE.badgeInactive,
        countActive: TABS_UNDERLINE.countActive,
        countInactive: TABS_UNDERLINE.countInactive,
        button: { active: 'active', inactive: 'quiet', disabled: 'quiet' },
        pill: 'relative flex items-center overflow-hidden whitespace-nowrap rounded-cape-control font-medium transition-colors duration-[250ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cape-primary-500 disabled:cursor-not-allowed disabled:opacity-60',
    },
    faded: {
        ...TABS_UNDERLINE,
        tab: `${TABS_UNDERLINE.tab} bg-origin-border`,
        active: `${TABS_UNDERLINE.active} bg-linear-to-t from-cape-primary-500/15 to-transparent dark:from-cape-primary-400/20`,
        inactive: `${TABS_UNDERLINE.inactive} hover:bg-linear-to-t hover:from-cape-neutral-500/15 hover:to-transparent dark:hover:from-white/10`,
    },
};

export const SWITCH_SIZES = {
    sm: { track: 'h-5 w-8', handle: 'h-3.5 w-3.5', on: 'translate-x-[15px]', off: 'translate-x-[3px]', halo: 'h-8 w-8', haloOn: 'translate-x-1.5', haloOff: '-translate-x-1.5', check: 'h-2.5 w-2.5', cross: 'h-2 w-2' },
    md: { track: 'h-7 w-11', handle: 'h-5 w-5', on: 'translate-x-5', off: 'translate-x-1', halo: 'h-10 w-10', haloOn: 'translate-x-2.5', haloOff: '-translate-x-1.5', check: 'h-3.5 w-3.5', cross: 'h-3 w-3' },
};

/** The box of a checkbox and a radio per size, with the dot and the ring of a marked radio. */
export const CHOICE_SIZES = {
    sm: { box: 'h-3.5 w-3.5', dot: 'h-1 w-1', ring: 'border-4' },
    md: { box: 'h-[18px] w-[18px]', dot: 'h-1.5 w-1.5', ring: 'border-[5px]' },
    lg: { box: 'h-[22px] w-[22px]', dot: 'h-2 w-2', ring: 'border-[6px]' },
};

/** Track, the mark on the handle and the pointer halo, per meaning of being on. */
export const SWITCH_VARIANTS = {
    primary: { track: 'bg-cape-primary-600 dark:bg-cape-primary-500', icon: 'text-cape-primary-600 dark:text-cape-primary-500', halo: 'bg-cape-primary-500' },
    success: { track: 'bg-cape-success-500', icon: 'text-cape-success-500', halo: 'bg-cape-success-500' },
    danger: { track: 'bg-cape-danger-500', icon: 'text-cape-danger-500', halo: 'bg-cape-danger-500' },
};

export const SWITCH_TINT = { track: '[background:var(--cape-color)]', icon: 'text-(--cape-color)', halo: '[background:var(--cape-color)]' };

export const FIELD_GROUP_SURFACES = {
    plain: 'bg-white ring-1 ring-cape-neutral-200 divide-cape-neutral-100 dark:bg-cape-neutral-900 dark:ring-white/10 dark:divide-white/10',
    muted: 'bg-cape-neutral-50 ring-1 ring-cape-neutral-200 divide-cape-neutral-100 dark:bg-white/5 dark:ring-white/10 dark:divide-white/10',
};

export const FIELD_GROUP_VARIANTS = {
    neutral: 'bg-cape-neutral-50 ring-cape-neutral-200 divide-cape-neutral-200 dark:bg-white/5 dark:ring-white/10 dark:divide-white/10',
    success: 'bg-cape-success-50 ring-1 ring-cape-success-200 divide-cape-success-200 dark:bg-cape-success-500/10 dark:ring-cape-success-500/30 dark:divide-cape-success-500/30',
    warning: 'bg-cape-warning-50 ring-1 ring-cape-warning-200 divide-cape-warning-200 dark:bg-cape-warning-500/10 dark:ring-cape-warning-500/30 dark:divide-cape-warning-500/30',
    danger: 'bg-cape-danger-50 ring-1 ring-cape-danger-200 divide-cape-danger-200 dark:bg-cape-danger-500/10 dark:ring-cape-danger-500/30 dark:divide-cape-danger-500/30',
};

export const FIELD_GROUP_TINT =
    'bg-[color-mix(in_oklab,var(--cape-color)_7%,white)] ring-1 ring-[color-mix(in_oklab,var(--cape-color)_30%,transparent)] divide-[color-mix(in_oklab,var(--cape-color)_30%,transparent)] dark:bg-[color-mix(in_oklab,var(--cape-color)_10%,transparent)]';

export const LIST_ITEM_VARIANTS = {
    muted: 'text-cape-neutral-500 dark:text-cape-neutral-400',
    danger: 'text-cape-danger-600 dark:text-cape-danger-400',
};

export const MENU_ITEM_VARIANTS = {
    default: 'text-cape-neutral-700 hover:bg-cape-neutral-50 focus:bg-cape-neutral-50 dark:text-cape-neutral-200 dark:hover:bg-white/5 dark:focus:bg-white/5',
    danger: 'text-cape-danger-600 hover:bg-cape-danger-50 focus:bg-cape-danger-50 dark:text-cape-danger-400 dark:hover:bg-cape-danger-500/10 dark:focus:bg-cape-danger-500/10',
};

export const PROGRESS_VARIANTS = {
    neutral: 'bg-cape-neutral-700 dark:bg-cape-neutral-300',
    primary: 'bg-cape-primary-600 dark:bg-cape-primary-500',
    success: 'bg-cape-success-600 dark:bg-cape-success-500',
    warning: 'bg-cape-warning-500 dark:bg-cape-warning-400',
    danger: 'bg-cape-danger-600 dark:bg-cape-danger-500',
};

export const PROGRESS_TINT = '[background:var(--cape-color)]';

export const PROGRESS_SIZES = { xs: 'h-0.5', sm: 'h-1', md: 'h-1.5' };

export const AVATAR_SIZES = {
    '2xs': 'h-5 w-5 text-[9px]',
    xs: 'h-6 w-6 text-[10px]',
    sm: 'h-7 w-7 text-xs',
    md: 'h-8 w-8 text-xs',
    lg: 'h-10 w-10 text-sm',
};

export const EDIT_BUTTON_SIZES = { sm: 'h-3.5 w-3.5', md: 'h-4 w-4' };

/**
 * The two ways a FormField labels its control. `caption` is the house caption above a value — small,
 * uppercase, grey; `label` is a plain sentence-case label in the text size, for long settings forms.
 */
export const FORM_FIELD_VARIANTS = {
    caption: {
        head: 'flex items-baseline justify-between gap-2',
        label: 'block text-[10px] font-medium uppercase tracking-wide text-cape-neutral-500 dark:text-cape-neutral-400',
        hint: 'text-[10px] font-medium uppercase tracking-wide text-cape-neutral-500 dark:text-cape-neutral-400',
        description: 'mt-0.5 text-xs text-cape-neutral-500 dark:text-cape-neutral-400',
        control: 'mt-1.5',
        error: 'mt-1.5 text-xs text-cape-danger-600 dark:text-cape-danger-400',
    },
    label: {
        head: 'flex items-center justify-between gap-2',
        label: 'block text-sm font-medium text-cape-neutral-900 dark:text-white',
        hint: 'text-sm text-cape-neutral-500 dark:text-cape-neutral-400',
        description: 'text-sm text-cape-neutral-500 dark:text-cape-neutral-400',
        control: 'mt-1',
        error: 'mt-2 text-sm text-cape-danger-600 dark:text-cape-danger-400',
    },
};

/**
 * A message that sits in the view beside what it is about — shadcn's alert: a hairline frame, the icon in a narrow
 * first column on a round halo, a medium title and a muted description. The variant tints frame, fill, halo and icon;
 * neutral stays grey.
 */
export const ALERT_BASE = 'relative grid w-full items-start gap-y-0.5 rounded-cape-menu border';

export const ALERT_SIZES = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-3.5 py-2.5 text-sm',
};

export const ALERT_VARIANTS = {
    neutral: {
        frame: 'border-cape-neutral-200 bg-white text-cape-neutral-900 dark:border-white/10 dark:bg-cape-neutral-900 dark:text-cape-neutral-100',
        icon: 'text-cape-neutral-500 dark:text-cape-neutral-400',
        halo: 'bg-cape-neutral-100 dark:bg-white/10',
        description: 'text-cape-neutral-500 dark:text-cape-neutral-400',
    },
    info: {
        frame: 'border-cape-info-200 bg-cape-info-50 text-cape-info-900 dark:border-cape-info-500/25 dark:bg-cape-info-500/10 dark:text-cape-info-100',
        icon: 'text-cape-info-500 dark:text-cape-info-400',
        halo: 'bg-cape-info-100 dark:bg-cape-info-500/15',
        description: 'text-cape-info-800/80 dark:text-cape-info-200/80',
    },
    success: {
        frame: 'border-cape-success-200 bg-cape-success-50 text-cape-success-900 dark:border-cape-success-500/25 dark:bg-cape-success-500/10 dark:text-cape-success-100',
        icon: 'text-cape-success-500 dark:text-cape-success-400',
        halo: 'bg-cape-success-100 dark:bg-cape-success-500/15',
        description: 'text-cape-success-800/80 dark:text-cape-success-200/80',
    },
    warning: {
        frame: 'border-cape-warning-200 bg-cape-warning-50 text-cape-warning-900 dark:border-cape-warning-500/25 dark:bg-cape-warning-500/10 dark:text-cape-warning-100',
        icon: 'text-cape-warning-500 dark:text-cape-warning-400',
        halo: 'bg-cape-warning-100 dark:bg-cape-warning-500/15',
        description: 'text-cape-warning-800/80 dark:text-cape-warning-200/80',
    },
    danger: {
        frame: 'border-cape-danger-200 bg-cape-danger-50 text-cape-danger-900 dark:border-cape-danger-500/25 dark:bg-cape-danger-500/10 dark:text-cape-danger-100',
        icon: 'text-cape-danger-500 dark:text-cape-danger-400',
        halo: 'bg-cape-danger-100 dark:bg-cape-danger-500/15',
        description: 'text-cape-danger-800/80 dark:text-cape-danger-200/80',
    },
};
export const ALERT_TINT = {
    frame: 'border-[color-mix(in_oklab,var(--cape-color)_30%,transparent)] bg-[color-mix(in_oklab,var(--cape-color)_7%,white)] text-[color-mix(in_oklab,var(--cape-color)_65%,black)] dark:bg-[color-mix(in_oklab,var(--cape-color)_10%,transparent)] dark:text-[color-mix(in_oklab,var(--cape-color)_25%,white)]',
    icon: 'text-(--cape-color)',
    halo: 'bg-[color-mix(in_oklab,var(--cape-color)_15%,transparent)]',
    description: 'text-[color-mix(in_oklab,var(--cape-color)_55%,black)] dark:text-[color-mix(in_oklab,var(--cape-color)_35%,white)]',
};


export const NAV_TREE_SIZES = {
    sm: { nav: 'text-[0.8125rem]', row: 'h-cape-control-xs min-h-cape-control-xs', groups: 'gap-3', glyph: '[--cape-nav-glyph:1rem]', tall: 'min-h-cape-control py-1', description: 'text-[0.6875rem] leading-4' },
    md: { nav: 'text-sm', row: 'h-cape-control min-h-cape-control', groups: 'gap-5', glyph: '[--cape-nav-glyph:1.25rem]', tall: 'min-h-cape-control-lg py-1.5', description: 'text-xs' },
    lg: { nav: 'text-base', row: 'h-cape-control-lg min-h-cape-control-lg', groups: 'gap-6', glyph: '[--cape-nav-glyph:1.5rem]', tall: 'min-h-cape-control-lg py-2', description: 'text-sm' },
};

export const NAV_TREE_ITEMS = {
    active: 'font-medium',
    inactive: 'text-cape-neutral-600 hover:bg-cape-neutral-100 hover:text-cape-neutral-900 dark:text-cape-neutral-400 dark:hover:bg-white/5 dark:hover:text-cape-neutral-100',
};

/**
 * What stands before the entries of a group. `rail` is the line behind them, `mark` the shape at each
 * entry with its colour in `idle` and `current`, `path` the line on the way down to the current entry,
 * `row` classes for the whole entry and `item` for its link.
 * Every shape hangs on `--cape-nav-at`, the middle of the group's icon.
 */
export const NAV_TREE_LIST_STYLES = {
    none: {},
    dots: {
        rail: 'left-[calc(var(--cape-nav-at)-0.5px)] top-0 -bottom-px w-px bg-[var(--cape-nav-rail,var(--cape-nav-line))] group-first/entry:top-1/2 group-last/entry:bottom-1/2',
        mark: 'left-[calc(var(--cape-nav-at)-3px)] top-[calc(50%-3px)] size-1.5 rounded-full',
        idle: 'bg-cape-neutral-400 dark:bg-cape-neutral-500',
        current: 'bg-(--cape-nav-mark)',
    },
    line: {
        rail: 'left-[calc(var(--cape-nav-at)-0.5px)] top-0 -bottom-px w-px bg-[var(--cape-nav-rail,var(--cape-nav-line))] group-last/entry:bottom-0',
        mark: 'left-[calc(var(--cape-nav-at)-1.5px)] top-[calc(50%-12px)] h-6 w-[3px] rounded-full',
        idle: 'hidden',
        current: 'bg-(--cape-nav-mark)',
    },
    branches: {
        rail: 'left-[calc(var(--cape-nav-at)-0.5px)] top-0 -bottom-px w-px bg-(--cape-nav-line) group-last/entry:bottom-[calc(50%+0.5rem)]',
        path: '[--cape-nav-line:var(--cape-nav-branch,var(--cape-nav-mark))]',
        mark: 'left-[calc(var(--cape-nav-at)-0.5px)] w-[13px] rounded-bl-[0.5rem] border-b border-l',
        idle: 'top-[calc(50%-10px)] h-[10px] border-(--cape-nav-line)',
        current: 'top-0 h-1/2 border-[var(--cape-nav-branch,var(--cape-nav-mark))]',
        row: '[--cape-nav-from:calc(var(--cape-nav-at)+14px)]',
        item: 'before:absolute before:inset-y-0 before:right-full before:w-(--cape-nav-from)',
    },
    rings: {
        rail: '[--cape-nav-above:var(--cape-nav-rail,var(--cape-nav-line))] [--cape-nav-below:var(--cape-nav-rail,var(--cape-nav-line))] left-[calc(var(--cape-nav-at)-0.5px)] top-0 -bottom-px w-px bg-[linear-gradient(var(--cape-nav-above)_calc(50%-6px),transparent_0_calc(50%+6px),var(--cape-nav-below)_0)] group-first/entry:[--cape-nav-above:transparent] group-last/entry:bottom-0 group-last/entry:[--cape-nav-below:transparent]',
        mark: 'left-[calc(var(--cape-nav-at)-4px)] top-[calc(50%-4px)] size-2 rounded-full border-[1.5px]',
        idle: 'border-cape-neutral-400 dark:border-cape-neutral-500',
        current: 'border-(--cape-nav-mark) bg-(--cape-nav-mark)',
    },
    bullets: {
        mark: 'left-[calc(var(--cape-nav-at)-3px)] top-[calc(50%-3px)] size-1.5 rounded-full',
        idle: 'bg-cape-neutral-400 dark:bg-cape-neutral-500',
        current: 'bg-(--cape-nav-mark)',
    },
};

/** The surface behind a row that has grown to show its whole text, over what stands beside the navigation. */
export const NAV_TREE_GROWN = 'data-grown:before:bg-white data-grown:before:shadow-lg data-grown:before:ring-1 data-grown:before:ring-cape-neutral-200 dark:data-grown:before:bg-cape-neutral-900 dark:data-grown:before:ring-white/10';

/** The surface under the current entry. `:where()` keeps it weaker than a class in `items.active`. */
export const NAV_TREE_HIGHLIGHTS = {
    none: { item: '[:where(&)]:text-(--cape-nav-ink)' },
    soft: { item: '[:where(&)]:bg-(--cape-nav-soft) [:where(&)]:text-(--cape-nav-ink)' },
    solid: {
        nav: '[--cape-nav-branch:var(--cape-nav-solid)]',
        entry: '[--cape-nav-mark:var(--cape-nav-on-solid)] [--cape-nav-rail:transparent]',
        item: '[:where(&)]:bg-(--cape-nav-solid) [:where(&)]:text-(--cape-nav-on-solid) [--cape-badge-fill:var(--cape-nav-on-solid)] [--cape-badge-ink:var(--cape-nav-solid)]',
    },
};

export const NAV_TREE_HIGHLIGHT_COLORS = {
    primary: '[--cape-nav-soft:color-mix(in_oklab,var(--color-cape-primary-500)_10%,transparent)] [--cape-nav-solid:var(--color-cape-primary-600)] [--cape-nav-on-solid:white] dark:[--cape-nav-soft:color-mix(in_oklab,var(--color-cape-primary-500)_15%,transparent)]',
    neutral: '[--cape-nav-soft:color-mix(in_oklab,var(--color-cape-neutral-500)_14%,transparent)] [--cape-nav-solid:var(--color-cape-neutral-900)] [--cape-nav-on-solid:white] dark:[--cape-nav-soft:color-mix(in_oklab,white_8%,transparent)] dark:[--cape-nav-solid:var(--color-cape-neutral-200)] dark:[--cape-nav-on-solid:var(--color-cape-neutral-900)]',
};

export const NAV_TREE_TEXT_COLORS = {
    primary: '[--cape-nav-ink:var(--color-cape-primary-700)] [--cape-nav-mark:var(--color-cape-primary-600)] dark:[--cape-nav-ink:var(--color-cape-primary-300)] dark:[--cape-nav-mark:var(--color-cape-primary-400)]',
    neutral: '[--cape-nav-ink:var(--color-cape-neutral-950)] [--cape-nav-mark:var(--color-cape-neutral-950)] dark:[--cape-nav-ink:white] dark:[--cape-nav-mark:white]',
};

/** A colour of the application in place of the two above; the text on a solid surface turns black or white by its lightness. */
export const NAV_TREE_TINT = {
    highlight: '[--cape-nav-soft:color-mix(in_oklab,var(--cape-nav-own-highlight)_14%,transparent)] [--cape-nav-solid:var(--cape-nav-own-highlight)] [--cape-nav-on-solid:oklch(from_var(--cape-nav-own-highlight)_clamp(0,(0.68_-_l)_*_1000,1)_0_0)] dark:[--cape-nav-soft:color-mix(in_oklab,var(--cape-nav-own-highlight)_20%,transparent)]',
    text: '[--cape-nav-ink:color-mix(in_oklab,var(--cape-nav-own-text)_70%,black)] [--cape-nav-mark:var(--cape-nav-own-text)] dark:[--cape-nav-ink:color-mix(in_oklab,var(--cape-nav-own-text)_55%,white)]',
};

export const NAV_TREE_GROUP_SURFACES = {
    none: '',
    filled: '[--cape-nav-inset:0.25rem] rounded-cape-menu bg-cape-neutral-100/70 py-1 dark:bg-white/5',
    bordered: '[--cape-nav-inset:0.25rem] rounded-cape-menu bg-cape-neutral-100/70 py-1 ring-1 ring-inset ring-cape-neutral-200 dark:bg-white/5 dark:ring-white/10',
};

/** Either the headings or the entries stand out; `inactive` replaces that of the items. */
export const NAV_TREE_HEADING_STYLES = {
    strong: { heading: 'font-semibold text-cape-neutral-900 dark:text-white' },
    muted: {
        heading: 'font-medium text-cape-neutral-500 dark:text-cape-neutral-400',
        inactive: 'font-medium text-cape-neutral-700 hover:bg-cape-neutral-100 hover:text-cape-neutral-900 dark:text-cape-neutral-200 dark:hover:bg-white/5 dark:hover:text-white',
    },
};
