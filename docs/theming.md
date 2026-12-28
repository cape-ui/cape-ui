---
description: 'Colours, radii, control heights and class tables: how to give Cape UI the look of your application.'
---

# Theming

The components ship one look and four ways to change it, each usable on its own. Nothing changes
until you touch one of them.

| Layer | What it changes | Where it lives |
| --- | --- | --- |
| [Tokens](#tokens) | colours, radii, control heights, motion — for every component at once | CSS variables |
| [Class hooks](#class-hooks) | any one part of any component, from CSS | `cape-*` classes and `data-*` attributes |
| [Theme object](#the-theme-object) | the defaults a component falls back to (`size`, `variant`) | `app.use(cape, { theme })` |
| [Class tables](#class-tables) | the class tables a component picks from (`variants`, `sizes`) | the same theme object |

How round things are has a name of its own, the [shape](#shape).

## Installing the tokens

Import the tokens once, after `tailwindcss`, in every Tailwind entry that styles Cape
components:

```css
@import 'tailwindcss';
@import '@cape-ui/cape-ui/css/theme.css';

@source '../node_modules/@cape-ui/cape-ui/src';
```

Without the import the `cape-*` utilities do not exist and the components render unstyled, so
this is the one step every application takes. See [Installation](/installation#styles).

## Tokens

`@cape-ui/cape-ui/css/theme.css` declares the tokens in a Tailwind `@theme` block. Every component uses
the utilities generated from them — `bg-cape-primary-500`, `rounded-cape-control`,
`h-cape-control` — and those read the variables at runtime. A theme is a stylesheet loaded after
the tokens that overrides variables, on `:root`, on `.dark`, or on any element to theme a subtree.

| Token | Default | Used for |
| --- | --- | --- |
| `--color-cape-primary-{50…950}` | the application's `--color-primary-*`, else Cape's teal | the accent: CTAs, set filters, focus rings, checked states |
| `--color-cape-neutral-{50…950}` | the application's `--color-gray-*`, else Tailwind gray | text, borders, quiet surfaces |
| `--color-cape-danger-*`, `-warning-*`, `-success-*`, `-info-*` | Tailwind red, amber, emerald, blue | status: wrong, worth a look, fine, note |
| `--radius-cape-control` | `0.75rem` | fields, buttons, select triggers |
| `--radius-cape-menu` | `1rem` | menus, toasts, icon boxes, field groups |
| `--radius-cape-card` | `1.25rem` | cards, modals, popovers |
| `--radius-cape-pagination` | unset, follows `--radius-cape-control` | page numbers and arrows of `Pagination`; `9999px` keeps them round under any level |
| `--spacing-cape-control-2xs`, `-xs`, `-sm`, `cape-control`, `-lg` | `1.5rem`, `1.75rem`, `2rem`, `2.25rem`, `2.5rem` | the heights of micro buttons, small buttons, small fields, fields, large fields |
| `--cape-duration-fast`, `-hover`, `-panel`, `-tooltip` | `150ms`, `500ms`, `350ms`, `120ms` | state changes, hover affordances, panels unfolding, tooltips |

```css
/* A calmer, squarer house style */
:root {
    --radius-cape-control: 0.25rem;
    --radius-cape-card: 0.5rem;
    --color-cape-primary-600: oklch(0.45 0.12 250);
}

```

### Status colours

The status roles do not follow the application. The components keep their own red, amber, emerald and blue,
so an application whose palette maps "danger" to orange does not silently recolour every error in them.
Each role is a scale of eleven steps, `50` to `950`, like the colours of Tailwind.

An application that wants one look maps the roles onto its own palette, step by step. The block below
does it for a palette named `danger`, `warning`, `success` and `info`; write the names of yours:

```css
@theme {
    --color-cape-danger-50: var(--color-danger-50);
    --color-cape-danger-100: var(--color-danger-100);
    --color-cape-danger-200: var(--color-danger-200);
    --color-cape-danger-300: var(--color-danger-300);
    --color-cape-danger-400: var(--color-danger-400);
    --color-cape-danger-500: var(--color-danger-500);
    --color-cape-danger-600: var(--color-danger-600);
    --color-cape-danger-700: var(--color-danger-700);
    --color-cape-danger-800: var(--color-danger-800);
    --color-cape-danger-900: var(--color-danger-900);
    --color-cape-danger-950: var(--color-danger-950);

    --color-cape-warning-50: var(--color-warning-50);
    --color-cape-warning-100: var(--color-warning-100);
    --color-cape-warning-200: var(--color-warning-200);
    --color-cape-warning-300: var(--color-warning-300);
    --color-cape-warning-400: var(--color-warning-400);
    --color-cape-warning-500: var(--color-warning-500);
    --color-cape-warning-600: var(--color-warning-600);
    --color-cape-warning-700: var(--color-warning-700);
    --color-cape-warning-800: var(--color-warning-800);
    --color-cape-warning-900: var(--color-warning-900);
    --color-cape-warning-950: var(--color-warning-950);

    --color-cape-success-50: var(--color-success-50);
    --color-cape-success-100: var(--color-success-100);
    --color-cape-success-200: var(--color-success-200);
    --color-cape-success-300: var(--color-success-300);
    --color-cape-success-400: var(--color-success-400);
    --color-cape-success-500: var(--color-success-500);
    --color-cape-success-600: var(--color-success-600);
    --color-cape-success-700: var(--color-success-700);
    --color-cape-success-800: var(--color-success-800);
    --color-cape-success-900: var(--color-success-900);
    --color-cape-success-950: var(--color-success-950);

    --color-cape-info-50: var(--color-info-50);
    --color-cape-info-100: var(--color-info-100);
    --color-cape-info-200: var(--color-info-200);
    --color-cape-info-300: var(--color-info-300);
    --color-cape-info-400: var(--color-info-400);
    --color-cape-info-500: var(--color-info-500);
    --color-cape-info-600: var(--color-info-600);
    --color-cape-info-700: var(--color-info-700);
    --color-cape-info-800: var(--color-info-800);
    --color-cape-info-900: var(--color-info-900);
    --color-cape-info-950: var(--color-info-950);
}
```

A single shade is changed the same way, without a palette behind it:

```css
:root {
    --color-cape-danger-600: oklch(0.55 0.2 20);
}
```

Colours: the primary and neutral roles follow the application's palette on purpose. An
application that already defines `--color-primary-*` and `--color-gray-*` gets its colours on
the components without any theme. The status roles do not; [Status colours](#status-colours) shows how to map them.

## Colours of your own

Every component with colour variants also takes `color`: `Badge`, `Progress`, `Switch`, `Alert`,
`FieldGroup` and a toast through `toast({ color })`. It takes a colour of its own in place of the
variant, for what carries no verdict, such as a category. A status stays a variant, so it follows
the status tokens.

`color` is any CSS colour, or a name from the component's palette in the theme. A fill, such as the
bar of a progress, the track of a switch or the rail of a toast, also takes a gradient.

```js
const theme = {
    badge: { colors: { dinghy: '#0ea5e9', keelboat: '#6366f1' } },
    progress: { colors: { season: 'linear-gradient(90deg, #0ea5e9, #db2777)' } },
};
```

```vue flavour=vue
<Badge color="dinghy">Dinghy</Badge>
<Progress :value="64" color="season" />
```

```html flavour=html
<cape-badge color="dinghy">Dinghy</cape-badge>
<cape-progress value="64" color="season"></cape-progress>
```

## Shape

Every component has three independent answers to how it looks: its `variant` is the styling,
its `size` the dimensions, its `shape` how round it is. None of them is baked into another: a
variant never brings a size or a roundness of its own.

`shape` is one of four levels. A level sets the three radius tokens for the element it sits on
and everything inside it.

| `shape` | Controls | Menus | Cards |
| --- | --- | --- | --- |
| `sharp` | `0` | `0` | `0` |
| `compact` | `0.375rem` | `0.5rem` | `0.75rem` |
| `rounded` | `0.75rem` | `1rem` | `1.25rem` |
| `pill` | fully round | `1rem` | `1.25rem` |

What takes the corners of a control but grows taller than one stops at `0.75rem`: text areas, rows
of two lines, tooltips and `tinted` tabs. Under `pill` they stay rounded rectangles; the drop zone of
`FileField` is fully round.

It is set where it should apply:

- on `<html shape="compact">` it is the look of the whole application,
- on a region it shapes that region: `<aside shape="sharp">`,
- on a single component it shapes that one: `<Button shape="pill">`.

Without a shape, `rounded` applies. `shape` is a plain attribute that every component passes to
its element, so it is not listed among a component's options. A menu takes the shape of the
control that opens it. `Modal` and `Sheet` leave the page and take `shape` as an option instead of
following the region they are opened from. Icon buttons, avatars and switches are always round.

The same levels exist as classes, `radius-sharp` to `radius-pill`, for markup where a class is
easier to set than an attribute.

```example theming/RadiusLevels
The four shapes
Each column is a region with its `shape`; the last button in every column carries `shape="pill"` itself.
```

For values of your own, set the tokens instead of a level, on `:root` or on any element:

```css
.invoice {
    --radius-cape-control: 0.25rem;
    --radius-cape-menu: 0.5rem;
    --radius-cape-card: 2rem;
}
```

## Fills in the dark

In the dark a field, a grey button, a grey icon button and a grey badge are one step lighter than the page or card they stand on. A popover or menu is already that step, so inside it they turn one step lighter again and stay visible, and the grey text of an empty field with them. A field turns dark while it has the focus, wherever it stands. Nothing has to be set for this.

A surface of your own with the tone of a popover gets the same by setting the fill:

```html
<div class="dark:bg-cape-neutral-800 dark:[--cape-quiet-fill:var(--color-cape-neutral-700)] dark:[--cape-quiet-fill-hover:var(--color-cape-neutral-600)] dark:[--cape-field-fill:var(--color-cape-neutral-700)] dark:[--cape-field-placeholder:var(--color-cape-neutral-300)]">…</div>
```

## Class hooks

Every component carries a class for itself and one for each of its parts, plus its state as
`data-*` attributes. The names are part of the public interface and only change in a major
release.

| Pattern | Example |
| --- | --- |
| `cape-<component>` | `cape-button`, `cape-combobox`, `cape-modal` |
| `cape-<component>__<part>` | `cape-combobox__option`, `cape-modal__footer`, `cape-switch__handle` |
| `data-variant`, `data-size` | `[data-variant="filter"]`, `[data-size="sm"]` |
| `data-state` | `open`, `closed`, `set`, `empty`, `checked`, `on`, `off`, `selected`, `highlighted`, `loading`, `disabled`, `editing`, `saving`, `active`, `invalid` |

```css
.cape-button[data-variant="cta"] { letter-spacing: 0.02em; }
.cape-combobox__option[data-state="selected"] { font-weight: 600; }
.cape-modal__panel { box-shadow: none; }
.dark .cape-toast__rail { opacity: 0.8; }
```

A plain rule always wins over the default look, whatever its specificity: the look stands in CSS
layers, your rule outside of them. Inside an `@layer` of your own it loses to the utilities, so write
these rules without one.

<details>
<summary>All hooks</summary>

<!-- theming:hooks -->

| Component | Root | Parts |
| --- | --- | --- |
| Alert | `cape-alert` `data-variant` `data-size` | `cape-alert__icon`, `cape-alert__title`, `cape-alert__description`, `cape-alert__actions`, `cape-alert__close` |
| AppShell | `cape-app-shell` | `cape-app-shell__header`, `cape-app-shell__menu`, `cape-app-shell__body`, `cape-app-shell__sidebar`, `cape-app-shell__content`, `cape-app-shell__aside`, `cape-app-shell__footer`, `cape-app-shell__backdrop`, `cape-app-shell__drawer` |
| Avatar | `cape-avatar` `data-size` | `cape-avatar__image`, `cape-avatar__initials` |
| Badge | `cape-badge` `data-variant` `data-color` `data-size` | `cape-badge__icon` |
| Breadcrumbs | `cape-breadcrumbs` | `cape-breadcrumbs__current`, `cape-breadcrumbs__link` |
| Button | `cape-button` `data-variant` `data-size` `data-state` `data-split` | `cape-button__spinner`, `cape-button__icon`, `cape-button__chip`, `cape-button__action`, `cape-button__divider`, `cape-button__menu`, `cape-button__chevron`, `cape-button__label` |
| ButtonGroup | `cape-button-group` |  |
| Card | `cape-card` `data-state` `data-interactive` | `cape-card__control`, `cape-card__header`, `cape-card__body`, `cape-card__footer` |
| CardMedia | `cape-card-media` |  |
| ChatPrompt | `cape-chat-prompt` | `cape-chat-prompt__header`, `cape-chat-prompt__body`, `cape-chat-prompt__leading`, `cape-chat-prompt__field`, `cape-chat-prompt__footer` |
| Checkbox | `cape-checkbox` `data-size` `data-state` `data-disabled` | `cape-checkbox__input`, `cape-checkbox__halo`, `cape-checkbox__box` |
| ChoiceSegment | `cape-choice-segment` `data-state` | `cape-choice-segment__menu`, `cape-choice-segment__option` `data-state`, `cape-choice-segment__hint` |
| CodeBlock | `cape-code-block` `data-language` | `cape-code-block__header`, `cape-code-block__filename`, `cape-code-block__language`, `cape-code-block__body`, `cape-code-block__pre`, `cape-code-block__copy` `data-state` |
| Collapsible | `cape-collapsible` `data-state` | `cape-collapsible__trigger`, `cape-collapsible__icon`, `cape-collapsible__label`, `cape-collapsible__chevron`, `cape-collapsible__content`, `cape-collapsible__body` |
| ColorPicker | `cape-color-picker` `data-state` `data-disabled` | `cape-color-picker__swatch`, `cape-color-picker__plane`, `cape-color-picker__hue`, `cape-color-picker__alpha`, `cape-color-picker__presets`, `cape-color-picker__preset`, `cape-color-picker__value` |
| ColumnPicker | `cape-column-picker` | `cape-column-picker__caption`, `cape-column-picker__reset` |
| Combobox | `cape-combobox` `data-variant` `data-size` `data-state` `data-disabled` | `cape-combobox__trigger`, `cape-combobox__menu` `data-variant`, `cape-combobox__search`, `cape-combobox__list`, `cape-combobox__loading`, `cape-combobox__clear-option`, `cape-combobox__option` `data-state`, `cape-combobox__empty` |
| CompactList |  | `cape-file-manager__compact-list` |
| ConfirmHost |  | `cape-confirm__title` `data-variant`, `cape-confirm__message` |
| ControlSlider | `cape-gallery-slider` `data-dragging` |  |
| DataTable | `cape-data-table` | `cape-data-table__selection`, `cape-data-table__table` `data-dividers`, `cape-data-table__head` |
| DateRangeField | `cape-date-range-field` `data-variant` `data-size` `data-state` `data-disabled` | `cape-date-range-field__input`, `cape-date-range-field__open`, `cape-date-range-field__trigger`, `cape-date-range-field__picker`, `cape-date-range-field__shortcuts`, `cape-date-range-field__months`, `cape-date-range-field__calendar`, `cape-date-range-field__days`, `cape-date-range-field__footer`, `cape-date-range-field__draft` |
| DateTimeField | `cape-date-time-field` `data-mode` `data-variant` `data-size` `data-state` `data-disabled` | `cape-date-time-field__input`, `cape-date-time-field__open`, `cape-date-time-field__shortcuts`, `cape-date-time-field__picker`, `cape-date-time-field__calendar`, `cape-date-time-field__days`, `cape-date-time-field__clock`, `cape-date-time-field__footer`, `cape-date-time-field__draft` |
| EditButton | `cape-edit-button` `data-size` | `cape-edit-button__glyph` |
| EditSegment | `cape-edit-segment` `data-state` | `cape-edit-segment__editor` |
| FieldCaption | `cape-field-caption` |  |
| FieldGroup | `cape-field-group` `data-variant` `data-muted` | `cape-field-group__label`, `cape-field-group__frame` |
| FieldSegment | `cape-field-segment` `data-state` `data-interactive` `data-saving` `data-error` | `cape-field-segment__label`, `cape-field-segment__value`, `cape-field-segment__control` |
| FileField | `cape-file-field` `data-state` `data-disabled` | `cape-file-field__zone`, `cape-file-field__list`, `cape-file-field__file`, `cape-file-field__remove` |
| FileManager | `cape-view` `data-embedded`, `cape-file-manager` `data-embedded` | `cape-file-manager__compact-header`, `cape-file-manager__info-toggle`, `cape-file-manager__info`, `cape-file-manager__selection-bar` |
| FilterPanel | `cape-filter-panel` |  |
| FormField | `cape-form-field` `data-variant` `data-invalid` | `cape-form-field__head`, `cape-form-field__label`, `cape-form-field__required`, `cape-form-field__hint`, `cape-form-field__description`, `cape-form-field__control`, `cape-form-field__error` |
| FormModal | `cape-form-modal` `data-state` | `cape-form-modal__footer` |
| Gallery | `cape-gallery`, `cape-gallery-ambient` `data-ambient`, `cape-gallery-ambient-edge` `data-edge`, `cape-gallery-embed-frame`, `cape-gallery-embed`, `cape-gallery-play-badge`, `cape-gallery-inline-arrow`, `cape-gallery-inline-controls` `data-playing`, `cape-gallery-inline-open` |  |
| GlobalSearch | `cape-global-search` | `cape-global-search__hints` |
| HoverCard | `cape-hover-card` | `cape-hover-card__panel` |
| Icon | `cape-icon` `data-icon` |  |
| IconButton | `cape-icon-button` `data-variant` `data-size` | `cape-icon-button__glyph` |
| IconPicker | `cape-icon-picker` `data-state` `data-disabled` | `cape-icon-picker__panel`, `cape-icon-picker__grid`, `cape-icon-picker__option` `data-state`, `cape-icon-picker__empty`, `cape-icon-picker__trigger` |
| InlineEdit | `cape-inline-edit` `data-state` `data-size` `data-error` | `cape-inline-edit__display`, `cape-inline-edit__pencil`, `cape-inline-edit__input`, `cape-inline-edit__save`, `cape-inline-edit__cancel`, `cape-inline-edit__refusal`, `cape-inline-edit__hint`, `cape-inline-edit__error` |
| Kbd | `cape-kbd` |  |
| Lightbox | `cape-gallery-lightbox`, `cape-gallery-image`, `cape-gallery-video`, `cape-gallery-embed-frame`, `cape-gallery-embed`, `cape-gallery-arrow`, `cape-gallery-progress`, `cape-gallery-pill`, `cape-gallery-tool`, `cape-gallery-arrow-slot` |  |
| List | `cape-list` |  |
| ListItem | `cape-list-item` | `cape-list-item__text`, `cape-list-item__label`, `cape-list-item__description` `data-variant`, `cape-list-item__value` |
| Menu | `cape-menu` `data-state` | `cape-menu__panel` |
| MenuGroup | `cape-menu-group` | `cape-menu-group__label` |
| MenuItem | `cape-menu-item` `data-variant` `data-state` | `cape-menu-item__body`, `cape-menu-item__label`, `cape-menu-item__description`, `cape-menu-item__check` |
| MenuSeparator | `cape-menu-separator` |  |
| MenuSub | `cape-menu-sub` `data-state` | `cape-menu-sub__value`, `cape-menu-sub__chevron`, `cape-menu__panel` |
| Modal | `cape-modal` `data-size` | `cape-modal__panel`, `cape-modal__header`, `cape-modal__title`, `cape-modal__actions`, `cape-modal__close`, `cape-modal__body`, `cape-modal__footer` |
| MoveModal |  | `cape-file-manager__move-failed` |
| MultiCombobox | `cape-multi-combobox` `data-variant` `data-size` `data-state` `data-count` | `cape-multi-combobox__trigger`, `cape-multi-combobox__search`, `cape-multi-combobox__list`, `cape-multi-combobox__loading`, `cape-multi-combobox__heading`, `cape-multi-combobox__option` `data-state`, `cape-multi-combobox__empty`, `cape-multi-combobox__clear-option` |
| MultiSelect | `cape-multi-select` `data-variant` `data-size` `data-state` `data-count` | `cape-multi-select__trigger`, `cape-multi-select__list`, `cape-multi-select__option` `data-state`, `cape-multi-select__empty`, `cape-multi-select__clear-option` |
| NavTree | `cape-nav-tree` `data-size` `data-list-style` `data-highlight` `data-group-surface` | `cape-nav-tree__group` `data-state`, `cape-nav-tree__heading`, `cape-nav-tree__icon`, `cape-nav-tree__items`, `cape-nav-tree__item` `data-state`, `cape-nav-tree__description`, `cape-nav-tree__badge`, `cape-nav-tree__rail`, `cape-nav-tree__mark`, `cape-nav-tree__row` |
| NumberField | `cape-number-field` `data-variant` `data-size` `data-disabled` | `cape-number-field__step`, `cape-number-field__affix` |
| OptionStrip | `cape-option-strip` `data-variant` `data-size` `data-disabled` `data-collapsed` | `cape-option-strip__surface`, `cape-option-strip__option` `data-state`, `cape-option-strip__count`, `cape-option-strip__marker` |
| PageFooter | `cape-page-footer` | `cape-page-footer__start`, `cape-page-footer__end` |
| PageLinks | `cape-page-links` | `cape-page-links__link` |
| Pagination | `cape-pagination` | `cape-pagination__per-page`, `cape-pagination__arrow`, `cape-pagination__number` `data-state`, `cape-pagination__page` |
| PersonChip | `cape-person-chip` | `cape-person-chip__image`, `cape-person-chip__initial` |
| Popover | `cape-popover` | `cape-popover__backdrop` |
| Progress | `cape-progress` `data-variant` `data-size` | `cape-progress__fill` |
| Prose | `cape-prose` |  |
| Radio | `cape-radio` `data-size` `data-state` `data-disabled` | `cape-radio__input`, `cape-radio__halo`, `cape-radio__box`, `cape-radio__dot` |
| RadioGroup | `cape-radio-group` `data-orientation` `data-disabled` |  |
| RemovableChip | `cape-removable-chip` |  |
| SearchInput | `cape-search-input` |  |
| SearchTrigger | `cape-search-trigger` |  |
| SelectField | `cape-select-field` `data-size` |  |
| SelectionBox | `cape-selection-box` |  |
| SelectMenu | `cape-select-menu` |  |
| Separator | `cape-separator` `data-orientation` |  |
| Sheet | `cape-sheet` `data-side` `data-dragging` | `cape-sheet__overlay`, `cape-sheet__grip`, `cape-sheet__handle`, `cape-sheet__header`, `cape-sheet__title`, `cape-sheet__description`, `cape-sheet__actions`, `cape-sheet__body`, `cape-sheet__footer` |
| ShimmerText | `cape-shimmer-text` | `cape-shimmer-text__band`, `cape-shimmer-text__copy` |
| Skeleton | `cape-skeleton` `data-variant` | `cape-skeleton__line` |
| Slider | `cape-slider` `data-disabled` `data-state` | `cape-slider__track`, `cape-slider__rail`, `cape-slider__fill`, `cape-slider__tick`, `cape-slider__handle`, `cape-slider__labels` |
| SortButton | `cape-sort-button` |  |
| SortMenu | `cape-sort-menu` | `cape-sort-menu__caption` |
| SwipeRow | `cape-swipe-row` | `cape-swipe-row__track`, `cape-swipe-row__dots`, `cape-swipe-row__dot` `data-state` |
| SwipeSlide | `cape-swipe-slide` |  |
| Switch | `cape-switch` `data-size` `data-state` `data-variant` `data-disabled` | `cape-switch__input`, `cape-switch__track`, `cape-switch__halo`, `cape-switch__handle` |
| Table | `cape-table` `data-dividers` `data-sticky-header` `data-keep-line-breaks` | `cape-table__region` |
| TableOfContents | `cape-table-of-contents` | `cape-table-of-contents__title`, `cape-table-of-contents__link` `data-state` |
| Tabs | `cape-tabs` `data-variant` `data-size` `data-icon-only` | `cape-tabs__tab` `data-state`, `cape-tabs__icon`, `cape-tabs__pill`, `cape-tabs__count`, `cape-tabs__mark` |
| TextArea | `cape-text-area` `data-size` |  |
| TextField | `cape-text-field-frame`, `cape-text-field` `data-size` | `cape-text-field__spinner`, `cape-text-field__affix` |
| ThemeSwitch | `cape-theme-switch` |  |
| ThemeToggle | `cape-theme-toggle` `data-state` |  |
| Thumbnails | `cape-gallery-thumbnails`, `cape-gallery-thumbnail` `data-position`, `cape-gallery-thumbnail-active` `data-position` |  |
| ToastHost | `cape-toasts`, `cape-toast` `data-variant` | `cape-toast__rail`, `cape-toast__icon`, `cape-toast__title`, `cape-toast__message`, `cape-toast__action`, `cape-toast__close`, `cape-toast__timer` |
| Tooltip | `cape-tooltip` `data-state` | `cape-tooltip__tip` `data-placement`, `cape-tooltip__arrow` |
| TrashView |  | `cape-file-manager__compact-trash` |
| TreeSelect | `cape-tree-select` `data-state` `data-disabled` | `cape-tree-select__trigger` `data-variant` `data-size`, `cape-tree-select__clear`, `cape-tree-select__menu`, `cape-tree-select__search`, `cape-tree-select__list`, `cape-tree-select__heading`, `cape-tree-select__option` `data-state`, `cape-tree-select__footer` |
| VideoControls | `cape-gallery-video-controls`, `cape-gallery-tool`, `cape-gallery-volume` |  |
| ViewProfileMenu | `cape-view-profile-menu` | `cape-view-profile-menu__naming`, `cape-view-profile-menu__actions` |
| WysiwygEditor | `cape-wysiwyg` | `cape-wysiwyg__toolbar`, `cape-wysiwyg__tool` `data-state`, `cape-wysiwyg__content` |

<!-- /theming -->

</details>

## The theme object

One object, one section per component family. A section holds the defaults a component falls
back to when an option is unset and the class tables it draws from. Hand it to the
[setup](/installation#setup) as `theme`; it layers over the defaults, so you name only what
differs.

```js
const theme = {
    button: { size: 'md', variant: 'primary', ripple: true },
    iconButton: { size: 'md', variant: 'quiet' },
    field: { size: 'md' },
    badge: { variant: 'neutral' },
    card: { mediaRatio: '3 / 2' },
    modal: { size: 'md' },
    optionStrip: { variant: 'segmented', size: 'md' },
    tabs: { variant: 'underline' },
    switch: { variant: 'primary' },
    menuItem: { variant: 'default' },
    editButton: { size: 'sm' },
};
```

It is handed over once, or for a part of the application only:

```vue flavour=vue
<script setup>
import { provideTheme, useTheme } from '@cape-ui/cape-ui/vue';

// Everything inside this component: smaller buttons and fields.
provideTheme({ button: { size: 'sm' }, field: { size: 'sm' } });

// What is in effect here, for a component of your own that wants the same tables.
const { variants } = useTheme('button');
</script>
```

```html flavour=html
<!-- One theme holds for the whole page. A part of it is changed with the tokens above. -->
<script>
    Cape.configure({ theme: { button: { size: 'sm' }, field: { size: 'sm' } } });
</script>
```

An option set on the component always wins over the theme.

## Class tables

Each section holds the defaults of its components and the class tables they draw from. The merge is
key by key, so a theme adds or replaces one entry and keeps the rest.

<!-- theming:sections -->

| Section | Defaults | Class tables | Components |
| --- | --- | --- | --- |
| `button` | `size: 'md'` `variant: 'primary'` `ripple: true` | `sizes` `variants` `split` | Button |
| `iconButton` | `size: 'md'` `variant: 'quiet'` `ripple: true` | `boxes` `glyphs` `variants` | IconButton, Tabs |
| `field` | `size: 'md'` | `base` `frame` `frameInvalid` `invalid` `sizes` `textareaSizes` | Combobox, DateRangeField, DateTimeField, FileField, IconPicker, MultiCombobox, MultiSelect, NumberField, SelectField, TextArea, TextField, TreeSelect |
| `select` |  | `variants` | Combobox, DateRangeField, MultiCombobox, MultiSelect, TreeSelect |
| `popover` |  | `surface` | Popover |
| `badge` | `variant: 'neutral'` `size: 'md'` | `base` `sizes` `variants` `tint` `colors` | Badge |
| `choice` | `radio: 'filled'` `size: 'md'` | `sizes` `boxes` `ring` | Checkbox, Radio |
| `fileField` |  | `zones` | FileField |
| `skeleton` |  | `surface` | Skeleton |
| `alert` | `variant: 'neutral'` `size: 'md'` | `base` `sizes` `variants` `tint` `colors` | Alert |
| `formField` | `variant: 'caption'` | `variants` | FormField |
| `tooltip` |  | `surface` `arrow` | Tooltip |
| `card` | `mediaRatio` |  | CardMedia |
| `modal` | `size: 'md'` | `sizes` `surface` `divider` | Modal |
| `chatPrompt` |  | `surface` `field` | ChatPrompt |
| `sheet` |  | `surface` | AppShell, Sheet |
| `toast` |  | `surface` `variants` `tint` `colors` | ToastHost |
| `optionStrip` | `variant: 'segmented'` `size: 'md'` | `frames` `sizes` `variants` | OptionStrip |
| `switch` | `variant: 'primary'` `size: 'md'` | `variants` `tint` `colors` `sizes` | Switch |
| `tabs` | `variant: 'underline'` `size: 'md'` | `variants` `sizes` `badge` | Tabs |
| `fieldGroup` |  | `surfaces` `variants` `tint` `colors` | FieldGroup |
| `listItem` |  | `variants` | ListItem |
| `menuItem` | `variant: 'default'` | `variants` | MenuItem |
| `editButton` | `size: 'sm'` | `sizes` | EditButton |
| `progress` | `variant: 'primary'` `size: 'sm'` | `variants` `tint` `colors` `sizes` | Progress |
| `avatar` | `size: 'md'` | `sizes` | Avatar |
| `navTree` | `size: 'md'` `listStyle: 'none'` `highlight: 'soft'` `highlightColor: 'primary'` `textColor: 'primary'` `groupSurface: 'none'` `headings: 'strong'` | `sizes` `items` `grown` `listStyles` `highlights` `highlightColors` `textColors` `tint` `colors` `groupSurfaces` `headingStyles` | NavTree |

<!-- /theming -->

`choice.radio` is `filled` or `ring`, a checked radio as an accent ring with a hollow centre, coloured by
`choice.ring`. The list of a select stands on `popover.surface`, like every other floating panel.

```js
theme: {
    button: {
        variants: {
            // A new variant, usable as <Button variant="brand">
            brand: 'bg-fuchsia-600 text-white font-medium hover:bg-fuchsia-500 focus-visible:ring-fuchsia-500',
            // The existing CTA, flatter
            cta: 'bg-cape-primary-600 text-white font-medium hover:bg-cape-primary-500 focus-visible:ring-cape-primary-500',
        },
    },
    select: {
        variants: {
            // A third trigger look, usable as variant="toolbar"
            toolbar: { base: 'flex items-center rounded-cape-control px-2', on: 'bg-cape-primary-500/10 text-cape-primary-800', off: 'text-cape-neutral-600 hover:bg-cape-neutral-100', clear: 'hover:bg-cape-primary-200/60' },
        },
    },
}
```

A button with a menu wears the same variant on both halves. `split` holds what only such a button has: the
`frame` around it and the `divider` between the halves, per variant, and in `half` another look for
the halves where the variant itself does not fit, such as the ring of `outlined`.

A select variant's `label` holds the classes of the value shown in the trigger. The built-in `field`
lets the value use the trigger's whole width (`truncate`); `filter` caps it at 12rem, so a
content-sized filter cannot grow with a long value (`max-w-[12rem] truncate`). A variant without
`label` keeps that 12rem cap, so a `field` that sits in a content-sized row and should stay narrow
sets `field.label: 'max-w-[12rem] truncate'` in the theme.

Classes you write into a theme must reach Tailwind's build like any other class: put the
theme file where your `@source` rules already look, or add it.

The built-in tables are exported as constants (`BUTTON_VARIANTS`, `SELECT_VARIANTS`,
`MODAL_SIZES`, …) for a theme that wants to derive from them rather than restate them.
`defaultTheme` holds them all in one object.

The box every input draws is `field.base`; `field.frame` and `field.frameInvalid` are the box of the
fields that hold a button beside the text (DateTimeField, DateRangeField). Replace the three
together for a look of your own, such as filled fields.

## A press that can be seen

`:active` alone is gone before a trackpad tap can be seen. `delegatePress()` from the core
entry holds a `cape-pressed` class on the pressed element for a readable moment, for
application chrome that is not a Cape component, such as a sidebar:

```js
import { delegatePress } from '@cape-ui/cape-ui';

const stop = delegatePress(document, '.sidebar-item');
```

```css
.sidebar-item:active,
.sidebar-item.cape-pressed {
    background-color: var(--color-cape-neutral-200);
}
```

It takes `{ minVisibleMs, className }` as a third argument (`180` and `'cape-pressed'` by
default) and returns a function that removes the listener.
