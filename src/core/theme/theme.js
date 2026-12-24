import { BADGE_TINT, BADGE_VARIANTS, BUTTON_SIZES, BUTTON_SPLIT, BUTTON_VARIANTS, ICON_BUTTON_BOXES, ICON_BUTTON_GLYPHS, ICON_BUTTON_VARIANTS } from '../styles/buttonStyles.js';
import { FIELD_BASE, FIELD_FRAME, FIELD_FRAME_INVALID, FIELD_INVALID, FIELD_SIZES, TEXTAREA_SIZES } from '../styles/fieldStyles.js';
import { SELECT_VARIANTS } from '../styles/selectVariants.js';
import {
    ALERT_BASE,
    AVATAR_SIZES,
    PROGRESS_SIZES,
    PROGRESS_VARIANTS,
    PROGRESS_TINT,
    ALERT_TINT,
    FIELD_GROUP_TINT,
    SWITCH_TINT,
    TOAST_TINT,
    ALERT_SIZES,
    ALERT_VARIANTS,
    BADGE_BASE,
    BADGE_SIZES,
    CHOICE_BOXES,
    CHOICE_SIZES,
    CHOICE_RING,
    EDIT_BUTTON_SIZES,
    FIELD_GROUP_SURFACES,
    FIELD_GROUP_VARIANTS,
    FILE_FIELD_ZONES,
    FORM_FIELD_VARIANTS,
    LIST_ITEM_VARIANTS,
    MENU_ITEM_VARIANTS,
    MODAL_DIVIDER,
    MODAL_SIZES,
    MODAL_SURFACE,
    NAV_TREE_GROUP_SURFACES,
    NAV_TREE_GROWN,
    NAV_TREE_HEADING_STYLES,
    NAV_TREE_HIGHLIGHT_COLORS,
    NAV_TREE_HIGHLIGHTS,
    NAV_TREE_ITEMS,
    NAV_TREE_LIST_STYLES,
    NAV_TREE_SIZES,
    NAV_TREE_TEXT_COLORS,
    NAV_TREE_TINT,
    SHEET_SURFACE,
    CHAT_PROMPT_SURFACE,
    CHAT_PROMPT_FIELD,
    OPTION_STRIP_FRAMES,
    OPTION_STRIP_SIZES,
    OPTION_STRIP_VARIANTS,
    POPOVER_SURFACE,
    SKELETON_SURFACE,
    SWITCH_SIZES,
    SWITCH_VARIANTS,
    TABS_BADGE,
    TABS_SIZES,
    TABS_VARIANTS,
    TOAST_SURFACE,
    TOAST_VARIANTS,
    TOOLTIP_ARROW,
    TOOLTIP_SURFACE,
} from '../styles/surfaceStyles.js';

/**
 * The package's own look, one section per component family. A section carries the defaults a
 * component falls back to when a prop is unset (`size`, `variant`, …) and the class tables
 * it draws from (`variants`, `sizes`). A theme overrides any part of it; a
 * table entry it does not name stays.
 */
export const defaultTheme = {
    button: {
        size: 'md',
        variant: 'primary',
        ripple: true,
        sizes: BUTTON_SIZES,
        variants: BUTTON_VARIANTS,
        split: BUTTON_SPLIT,
    },
    iconButton: {
        size: 'md',
        variant: 'quiet',
        ripple: true,
        boxes: ICON_BUTTON_BOXES,
        glyphs: ICON_BUTTON_GLYPHS,
        variants: ICON_BUTTON_VARIANTS,
    },
    field: {
        size: 'md',
        base: FIELD_BASE,
        frame: FIELD_FRAME,
        frameInvalid: FIELD_FRAME_INVALID,
        invalid: FIELD_INVALID,
        sizes: FIELD_SIZES,
        textareaSizes: TEXTAREA_SIZES,
    },
    select: {
        variants: SELECT_VARIANTS,
    },
    popover: {
        surface: POPOVER_SURFACE,
    },
    badge: {
        variant: 'neutral',
        base: BADGE_BASE,
        size: 'md',
        sizes: BADGE_SIZES,
        variants: BADGE_VARIANTS,
        tint: BADGE_TINT,
        colors: {},
    },
    choice: {
        radio: 'filled',
        size: 'md',
        sizes: CHOICE_SIZES,
        boxes: CHOICE_BOXES,
        ring: CHOICE_RING,
    },
    fileField: {
        zones: FILE_FIELD_ZONES,
    },
    skeleton: {
        surface: SKELETON_SURFACE,
    },
    alert: {
        variant: 'neutral',
        base: ALERT_BASE,
        size: 'md',
        sizes: ALERT_SIZES,
        variants: ALERT_VARIANTS,
        tint: ALERT_TINT,
        colors: {},
    },
    formField: {
        variant: 'caption',
        variants: FORM_FIELD_VARIANTS,
    },
    tooltip: {
        surface: TOOLTIP_SURFACE,
        arrow: TOOLTIP_ARROW,
    },
    card: {
        /** The shape pictures are shown in — a house decision, so it has no value until an application names one. */
        mediaRatio: '',
    },
    modal: {
        size: 'md',
        sizes: MODAL_SIZES,
        surface: MODAL_SURFACE,
        divider: MODAL_DIVIDER,
    },
    chatPrompt: {
        surface: CHAT_PROMPT_SURFACE,
        field: CHAT_PROMPT_FIELD,
    },
    sheet: {
        surface: SHEET_SURFACE,
    },
    toast: {
        surface: TOAST_SURFACE,
        variants: TOAST_VARIANTS,
        tint: TOAST_TINT,
        colors: {},
    },
    optionStrip: {
        variant: 'segmented',
        size: 'md',
        frames: OPTION_STRIP_FRAMES,
        sizes: OPTION_STRIP_SIZES,
        variants: OPTION_STRIP_VARIANTS,
    },
    switch: {
        variant: 'primary',
        variants: SWITCH_VARIANTS,
        tint: SWITCH_TINT,
        colors: {},
        size: 'md',
        sizes: SWITCH_SIZES,
    },
    tabs: {
        variant: 'underline',
        variants: TABS_VARIANTS,
        size: 'md',
        sizes: TABS_SIZES,
        badge: TABS_BADGE,
    },
    fieldGroup: {
        surfaces: FIELD_GROUP_SURFACES,
        variants: FIELD_GROUP_VARIANTS,
        tint: FIELD_GROUP_TINT,
        colors: {},
    },
    listItem: {
        variants: LIST_ITEM_VARIANTS,
    },
    menuItem: {
        variant: 'default',
        variants: MENU_ITEM_VARIANTS,
    },
    editButton: {
        size: 'sm',
        sizes: EDIT_BUTTON_SIZES,
    },
    progress: {
        variant: 'primary',
        variants: PROGRESS_VARIANTS,
        tint: PROGRESS_TINT,
        colors: {},
        size: 'sm',
        sizes: PROGRESS_SIZES,
    },
    avatar: {
        size: 'md',
        sizes: AVATAR_SIZES,
    },
    navTree: {
        size: 'md',
        listStyle: 'none',
        highlight: 'soft',
        highlightColor: 'primary',
        textColor: 'primary',
        groupSurface: 'none',
        headings: 'strong',
        sizes: NAV_TREE_SIZES,
        items: NAV_TREE_ITEMS,
        grown: NAV_TREE_GROWN,
        listStyles: NAV_TREE_LIST_STYLES,
        highlights: NAV_TREE_HIGHLIGHTS,
        highlightColors: NAV_TREE_HIGHLIGHT_COLORS,
        textColors: NAV_TREE_TEXT_COLORS,
        tint: NAV_TREE_TINT,
        colors: {},
        groupSurfaces: NAV_TREE_GROUP_SURFACES,
        headingStyles: NAV_TREE_HEADING_STYLES,
    },
};

function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** `patch` wins; nested objects merge key by key, so a theme can add one variant without restating the rest. */
export function mergeTheme(base, patch) {
    if (!isPlainObject(patch)) {
        return base;
    }

    const merged = { ...base };

    for (const [key, value] of Object.entries(patch)) {
        merged[key] = isPlainObject(value) && isPlainObject(base?.[key]) ? mergeTheme(base[key], value) : value;
    }

    return merged;
}

/** Names a theme where it is written; it returns the object unchanged and exists for the reader. */
export function defineTheme(theme) {
    return theme;
}

/** The theme an application starts from: the defaults, with its own theme layered on. */
export function resolveTheme(theme) {
    return theme ? mergeTheme(defaultTheme, theme) : defaultTheme;
}
