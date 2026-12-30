# Cape UI for AI Agents

What an agent needs to build with `@cape-ui/cape-ui` in a project that has it installed. Everything
referenced here ships inside the package, under `node_modules/@cape-ui/cape-ui/`.

## What it is

A Vue 3 UI library styled with Tailwind CSS 4: components, a datagrid, a gallery, a global
search and a file manager. It knows no backend. Components that need a server describe the
endpoints they expect in a contract; any backend answering them works.

## Rules

- Import everything from `@cape-ui/cape-ui/vue`. Never import a file from `@cape-ui/cape-ui/src` directly.
  Exceptions with their own entry: `@cape-ui/cape-ui/vue/wysiwyg` (rich text, needs TipTap),
  `@cape-ui/cape-ui/vue/heroicons` (needs `@heroicons/vue`), the mail blocks `@cape-ui/cape-ui/mail`
  (needs `mustache`, server only), and the framework-free `@cape-ui/cape-ui`.
- Search the inventory below before building a control. A near-duplicate of an existing
  component is a defect.
- Colours come from Cape's tokens: `cape-primary-*`, `cape-neutral-*` (`bg-cape-primary-600`,
  `text-cape-neutral-500`). Every colour class carries its `dark:` variant.
- The quietest text is `text-cape-neutral-500 dark:text-cape-neutral-400`, and `text-cape-neutral-600`
  on a grey fill. Anything fainter falls below a contrast of 4.5 : 1 and is for icons only.
- A status is coloured with `cape-danger-*`, `cape-warning-*`, `cape-success-*` or `cape-info-*`.
- `Badge`, `Progress`, `Switch`, `Alert`, `FieldGroup` and `toast({ … })` take `color` for a colour
  with no verdict, such as a category: any CSS colour, a name from the theme's `<section>.colors`
  (`badge.colors`), or on a fill (progress bar, switch track, toast rail) a gradient. A status is
  always a variant, never a `color`.
  Never a fixed `red-500` or `amber-400` for a status beside library components: those do not follow
  when the application changes the tokens.
- Cape never talks to a server on its own account. Requests go through the client the
  application provides; addresses are always passed in as props or options.
- All wording goes through the translator (`useTranslator().t('English text')`); components
  fall back to English when the application provides none. A value inside a sentence is a
  `:token`: `t(':count returns', { count })`.
- Read a component's `defineProps` in `node_modules/@cape-ui/cape-ui/src/vue/<topic>/<Name>.vue` when a
  prop is unclear. The source is the reference.
- Every component has a page at `node_modules/@cape-ui/cape-ui/docs/components/<name>.md`
  (`data-table.md`, `gallery.md`, `combobox.md`): what it is for, the values of its options and
  the notes that do not fit a prop comment. Read it before using a component for the first
  time. A block that starts with `api` stands for the options table, which is the component's
  `defineProps`, its `defineEmits` and its `<slot>` tags, each described by the comment before it.
  The comments and pages name things in no framework's notation: "the value" is `modelValue`, bound
  with `v-model`; an option with an `update:<name>` event is bound with `v-model:<name>`. In HTML the
  value is `value`, told by `change`.
- A page holds what is true in every framework. Code that differs stands in consecutive blocks marked
  `flavour=vue` and `flavour=html`; take the one of your project. Server code is marked `flavour=node` and
  `flavour=php`. `<DocGuide topic="lists" />` stands
  for a link to the guide of the framework: for HTML `docs/html-list-views.md`, for Vue
  `node_modules/@cape-ui/cape-ui/docs/vue-list-views.md`, the code of a whole list with `useDataTable`, `useSelection`, `useColumnPicker`, `useViewProfiles` and
  `useFilterPanelDock`. Read it before building a list; their settings are on the component pages.
- Every page comes with working examples. A block `example gallery/FromList` on a page names
  the file `node_modules/@cape-ui/cape-ui/docs/examples/gallery/FromList.vue`; the lines
  under the name are its caption. Read the example before writing your own use of a
  component, and start from it. A block `looks Button` lists what the component's `variant`,
  `size` and `shape` may be and its boolean states; it has no file. Two things in the examples belong to the docs alone and stay
  out of your code: `<Named>`, a wrapper that prints a caption under its content, and
  everything imported from `../_support/`, which draws placeholder pictures and data.
- Bulk actions of a `DataTable` stand in a row of their own under the toolbar: give the table
  `:selection="selection"` from `useSelection` and put the buttons into its `selection` slot. Never put them, or a
  count of ticked rows, into the `toolbar` slot, and never hide the search while rows are ticked. Row hover and the
  tint of ticked rows come from the table; write no classes for them.
- Corners come from the radius tokens: `rounded-cape-control` on what a pointer aims at,
  `rounded-cape-menu` on menus and small tiles, `rounded-cape-card` on cards and frames. Never a
  fixed `rounded-md` or `rounded-lg` on something of your own beside library components.

## Behaviour without a framework

What a component does lives in controllers exported from the framework-free `@cape-ui/cape-ui`
(`createCombobox`, `createDataTable`, `createLightbox`, `createFileManager`, …); the Vue components
only draw and pass input on. In a Vue project use the components, never a controller directly.
Reach for a controller only when building a component for another framework or a page without
one; `node_modules/@cape-ui/cape-ui/docs/core.md` describes their shape. When changing the library
itself: behaviour goes into `src/core`, never into a `.vue` file, and `src/core` never imports `vue`.
A `<style>` block on a `cape-*` class stands in `@layer cape`, as in `Gallery.vue`, so a plain rule of the
application wins over it. Heights come from `h-cape-control*` and durations from `--cape-duration-*`,
never from a number of their own.

## HTML elements

Every component is also an HTML element, `<cape-button>` for `Button`, usable in a page without a
build from `dist/html/cape.js` and `dist/cape.css`, or imported from `@cape-ui/cape-ui/elements`. Full
description: `docs/elements.md`.

- The elements come from one mechanism in `src/elements`, not from a file per component. A new
  component exported from `src/vue/index.js` is an element at once; add nothing for it.
- Options are attributes, lists and objects as JSON; content between the tags fills the slots,
  named ones through `slot="…"`; a value follows `value`, `change` and the form.
- An element has no box (`display: contents`): space several with `gap`, never with `space-y-*`.
- Markup a component cannot take as it is gets a reader in `src/elements/markup.js`: `<option>`
  and `<optgroup>` for options, `<table>` for rows. Add a reader only for markup HTML itself forces.
- Behaviour never goes into `src/elements`; it belongs to the core, as for Vue.
- A place that differs per entry (`option` and `selected` of a select, `count` of tabs, `hint` of a choice segment,
  `selected` of an icon picker) is a `<template slot="option">` with `{field}` for a value: every key of the entry,
  `data-*` of an `<option>` included. A `<template>` without a placeholder is plain content. Never write a script that
  draws entries. The mechanism is `src/elements/pattern`, shared with the tables; a new slot needs nothing added.
- A list from a server is `<cape-data-table src="…">` around a `<table>` whose `<tbody>` holds one `<tr>` in a
  `<template>`: the pattern of every row, with `{field}` for a value. `sort="field"` on a `<th>` sorts, a
  field with a `name` in `slot="toolbar"` filters. The pattern knows no conditions or formats; the server
  sends finished text. `selectable` with buttons in `slot="selection"` and `element.selection` is a bulk
  action, in a row of its own under the toolbar. `column-picker` lets columns be hidden, `slot="filters"` puts filters into a panel, and
  `<template slot="cards">` or `<template slot="list">` draws the same rows another way; `views-url` saves views. Read
  `docs/html-list-views.md` before building one. Its parts are in
  `src/elements/table`.
- After changing `src/elements`, run `npm test` in `playground` (`tests/elements.spec.js`) and
  rebuild the files in `dist` with `npm run build:cdn` there.

In a page that loads Vue from a CDN, use `dist/vue/cape.js` with the same `dist/cape.css` instead: it
holds every component of `@cape-ui/cape-ui/vue` as `Cape.Button`, `Cape.cape` and so on, without Vue itself.
Register each component under a name with a dash (`components: { CapeButton: Cape.Button }`) and write
`<cape-button>`. Never load both scripts in one page. One script holds one flavour; the build fails when
another framework gets into it. Both scripts are complete, with the text editor and all Heroicons
(`<cape-wysiwyg-editor>`, `<cape-heroicon-picker>`, `<cape-named-heroicon name="heroicon-o-home">`). In a build,
`include({ WysiwygEditor })` from `@cape-ui/cape-ui/elements` adds an element that has an entry of its own.
Such a page may load `@tailwindcss/browser@4` for its own layout: the script tells it Cape's tokens and the `dark`
class, so never declare them again. With Vue, write the content in `<script type="text/x-template">`: in the page
itself the browser drops `<tr>` and `<td>` inside a component tag.

## Setup

```css
@import 'tailwindcss';
@import '@cape-ui/cape-ui/css/theme.css';

@source '../node_modules/@cape-ui/cape-ui/src';
```

```js
// vite.config.js — required, or the development server loads the package twice and toasts stay silent
export default defineConfig({ optimizeDeps: { exclude: ['@cape-ui/cape-ui'] } });
```

```js
import { createHttpClient, cape } from '@cape-ui/cape-ui/vue';

app.use(cape, {
    theme,        // optional: a theme object, see docs/theming.md
    t, locale,    // optional: the application's translator and locale
    http,         // optional: request client { get, send }; createHttpClient({ headers }) builds one
    navigate,     // optional: (url) => void, how a link is opened; defaults to a page load
    viewState,    // optional: keeps table state across page swaps in router-less hosts
});
```

Providers a view sets up once when it uses them: `provideIcons(set)`, `provideConfirm()` with
`<ConfirmHost />`, `provideToasts()` with `<ToastHost />`.

## Inventory

All from `@cape-ui/cape-ui/vue`.

| Topic | Names |
| --- | --- |
| Actions | `Button`, `ButtonGroup`, `IconButton`, `EditButton`, `vRipple` |
| Forms | `FormField`, `FieldCaption`, `TextField`, `NumberField`, `TextArea`, `FileField`, `Checkbox`, `Radio`, `RadioGroup`, `Switch`, `Slider`, `ColorPicker`, `ChatPrompt` |
| Selects | `Combobox`, `SelectMenu`, `MultiCombobox`, `MultiSelect`, `TreeSelect`, `OptionStrip`, `SelectField` |
| Dates | `DateTimeField`, `DateRangeField` |
| Inline editing | `InlineEdit`, `FieldGroup`, `FieldSegment`, `ChoiceSegment`, `EditSegment` |
| Overlays | `Modal`, `FormModal`, `Sheet`, `Popover`, `Tooltip`, `HoverCard`, `Menu`, `MenuItem`, `MenuGroup`, `MenuSeparator`, `MenuSub`, `ConfirmHost`, `useConfirm`, `ToastHost`, `useToast` |
| Display | `Card`, `CardMedia`, `Badge`, `Avatar`, `Alert`, `Progress`, `Skeleton`, `Separator`, `Kbd`, `List`, `ListItem`, `PersonChip`, `RemovableChip`, `ShimmerText`, `Collapsible`, `Tabs`, `Table`, `SwipeRow`, `SwipeSlide` |
| Layout | `AppShell`, `NavTree`, `Breadcrumbs`, `TableOfContents`, `CodeBlock`, `Prose`, `ThemeToggle`, `ThemeSwitch`, `PageLinks`, `PageFooter` |
| Datagrid | `DataTable`, `Pagination`, `FilterPanel`, `ColumnPicker`, `ViewProfileMenu`, `SearchInput`, `SelectionBox`, `SortButton`, `SortMenu`, `useDataTable`, `useSelection`, `useViewProfiles`, `useColumnPicker`, `useAutoMobileMode`, `useFilterPanelDock` |
| Gallery | `Gallery`, `Lightbox`, `Thumbnails`, `useSlider`, `openLightbox`, `vPreloadImage`, `preloadImage`, `GALLERY_LABELS` |
| Search | `GlobalSearch`, `SearchTrigger`, `registerSearchRows` |
| File manager | `FileManager` |
| Icons | `Icon`, `IconPicker`, `provideIcons`, `BUILTIN_ICONS` |
| Composables | `useViewWidth`, `useOptionSearch`, `useSortableTiles`, `useTranslator`, `useHttpClient`, `useNavigator`, `useTheme` |

## Looks picked by name

- Every component answers three separate questions: `variant` is the styling, `size`
  the dimensions, `shape` how round it is. Never expect one to bring another along, and never
  add a variant that fixes a size or a roundness.
- `size` is `sm`, `md` or `lg` wherever a component has a height: fields, selects, buttons, tabs,
  `NavTree`, `Badge`, `Checkbox` and `Radio`; `Alert` and `Switch` take `sm` and `md`. `md` is the default.
  Use `sm` in dense views, never a height or text-size class of your own.
- `shape` is `sharp`, `compact`, `rounded` or `pill`. It is a plain attribute, not a listed prop:
  on `<html>` it shapes the application, on any element the region inside it, on a component
  that one (`<Button shape="pill">`). Leave it unset unless the design asks for an exception; the
  application's setting applies. `Modal` and `Sheet` take it as a prop. Never write a fixed
  `rounded-*` class to change how round a component is.
- `Button` `variant`, one line each; `primary` is the default:
  <!-- usage:button.variant -->
  - `cta`: One step to finish; one per page or dialog
  - `primary`: The main action of a view, always there
  - `secondary`: The second action, beside the main one
  - `outlined`: Alone, or among equal choices
  - `ghost`: Repeats on every row or sits inside content
  - `danger`: What cannot be undone
  <!-- /usage -->
  The second action beside the main one is `secondary`, whether the main one is `primary` or
  `cta`; Cancel stands left of the `cta`. Never a `cta` in a toolbar.
- Everything a click acts on is reached with Tab: a `Button`, a link or a component that is one. Never put a
  click on a plain element. A `Card` with a click gets a `label`, which turns it into a button.
- Nothing may depend on hovering: a touch screen has none. What appears under the pointer also needs
  `[@media(hover:none)]:opacity-100`. A small control of your own takes `touch-target`, which gives a finger room
  without changing its look; rows of controls wrap (`flex-wrap`), and a `Table` scrolls sideways by itself.
- Where the keyboard stands shows by itself: every control has a focus ring in the primary colour. Never take it
  away with `outline-none` without drawing another one.
- What does something is a `Button`, never text styled as a link; a link leads to another page.
  Inside a field, in the `trailing` slot of `TextField`, it is an `IconButton` in `size="xs"` when a
  familiar icon says it, such as `cape:outline:eye` and `cape:outline:eye-slash` for a secret;
  otherwise a `Button` in `variant="secondary" size="xs"`.
- `IconButton` `variant`, one line each; `quiet` is the default:
  <!-- usage:iconButton.variant -->
  - `quiet`: Beside content, such as the actions of a row
  - `secondary`: The second tool, beside the main one
  - `primary`: The main tool of a view
  - `outlined`: Alone, or among equal tools
  - `danger`: What cannot be undone
  - `active`: A tool that is switched on
  - `plain`: Inside another control, without a surface
  <!-- /usage -->
- `NavTree` has no `variant`; its look is six settings that combine freely: `listStyle`, `highlight`,
  `highlightColor`, `textColor`, `groupSurface` and `headings`. For the sidebar of an application start from
  `docs/examples/nav-tree/Sidebar.vue`, and set them once in the theme under `navTree`. Entries without a group
  go into a group without a `label`; never hide a heading with CSS. Remember folded groups with `closed`.
- `Badge` `variant`, one line each; `neutral` is the default:
  <!-- usage:badge.variant -->
  - `neutral`: No status, or nothing is known
  - `primary`: Stands out in the theme colour, such as New
  - `info`: Worth knowing, no action
  - `success`: Fine: done, paid, active
  - `warning`: Worth a look: pending, due soon
  - `danger`: Wrong: failed, overdue, blocked
  - `filled`: A count that waits for someone, such as unread mail
  <!-- /usage -->
- `Alert` `variant`, one line each; `neutral` is the default:
  <!-- usage:alert.variant -->
  - `neutral`: Information without a verdict
  - `info`: Worth knowing, nothing to do
  - `success`: Something went through
  - `warning`: Worth a look before going on
  - `danger`: Something failed or is wrong
  <!-- /usage -->
- `Progress` `variant`, one line each; `primary` is the default:
  <!-- usage:progress.variant -->
  - `neutral`: Quiet, beside other content
  - `primary`: Progress without a verdict
  - `success`: Done, or well within a limit
  - `warning`: Close to a limit
  - `danger`: Over a limit, or failed
  <!-- /usage -->
- `Switch` `variant` colours it while on, one line each; `primary` is the default:
  <!-- usage:switch.variant -->
  - `primary`: On adds something, such as a notification
  - `success`: On means healthy, such as a running service
  - `danger`: On is a risk, such as maintenance mode
  <!-- /usage -->
- `DateTimeField` `variant`, one line each; `field` is the default:
  <!-- usage:dateTimeField.variant -->
  - `field`: A date in a form, shown in an input
  - `button`: A bare trigger; the view writes the date out itself
  <!-- /usage -->
- Picking one value from a list is a `Combobox`, or a `SelectMenu` when the list is too short to
  search. Never a native `<select>`, and never `SelectField`, which wraps one, unless the user asks for
  the browser's own picker by name. A `Combobox` inside a `FormField` with `error` turns red on
  its own.
- Two to five short options side by side are an `OptionStrip`, one line per `variant`; `segmented` is the default:
  <!-- usage:optionStrip.variant -->
  - `segmented`: One answer out of a few
  - `pills`: Several answers, each a switch of its own
  <!-- /usage -->
  With `multiple` it becomes `pills` on its own; write `variant="pills"` only for single-answer pills.
  An option's `count` shows as a badge beside its label. In a panel that can get narrow, such as a
  sidebar, give the strip `collapsible`: it spans its container and drops the labels of options with
  an `icon` once they do not fit, keeping icon and count.
- Choosing the colour scheme is a `ThemeSwitch` with the value `system`, `light` or `dark`; a single button that
  only flips between light and dark is a `ThemeToggle` with a boolean. Both only report the wish: put the class
  `dark` on the root element yourself, and with `system` follow `prefers-color-scheme` when it changes.
  Never build the strip of monitor, sun and moon by hand.
- Icons: `<Icon name="…">` and every `icon` prop read the set the application registers with
  `provideIcons()`. Glyphs the components draw themselves are named `cape:solid:<name>` or
  `cape:outline:<name>`, such as `cape:solid:x-mark`. Only the names listed in `BUILTIN_ICONS` exist;
  they are the package's own and not those of Heroicons or any other set, so never guess one.
  An unknown name draws nothing and is named in the console during development. An entry of a
  built-in name in `provideIcons()` replaces that glyph everywhere. Never draw an `<svg>` of
  your own for a glyph that has an `cape:` name.
- `IconPicker` takes `sets` of icon names: `[{ value, label, icons: ['cape:solid:star'] }]`, in HTML as JSON in the
  `sets` attribute. Use `load` and `owns` only for a set too large to list; never wrap `Icon` in a component of your own for it.
- `Tabs` `variant` is the look only: `underline` is the default and marks the active tab with a
  line. `tinted` adds a light fill in the primary colour, `faded` a fill that runs out towards
  the top, `pill` stands every tab on the line as a button with a ripple, its corners following the `shape`. Use one look
  across a view.
- `Tabs` `icon-only` is the content: in any variant, a tab with an `icon` shows only the icon.
  Every item still needs its `label`, which becomes tooltip and accessible name; a `count` sits
  as a badge on the icon. Round icon buttons as tabs are `variant="pill"` with `icon-only`.
- `Tabs` `size`: `md` is the default. `sm` is for dense views and side panels, `lg` for a strip
  that divides a whole page.
- A control with an error stands in a `FormField` with `error`; the field turns red on its own.
- Values edited in place (`InlineEdit`, `EditSegment`, `ChoiceSegment`) save through `save`, `saving` and `error`.
  Clear `error` on the next `save` and on `cancel`, which says the person has closed the message.
  They are buttons already; never wrap one in a button or a link. Around an `interactive` `FieldSegment` of your own,
  put the click on the wrapper and pass `expanded`.

## Server contracts

Read the contract before wiring a server-backed component, and before writing its backend.

| Component | Contract |
| --- | --- |
| Datagrid: rows, saved views | `node_modules/@cape-ui/cape-ui/docs/contracts/datagrid.md` |
| Global search | `node_modules/@cape-ui/cape-ui/docs/contracts/search.md` |
| File manager | `node_modules/@cape-ui/cape-ui/docs/contracts/file-manager.md` |

In a Laravel project, check `composer.json` for `cape-ui/laravel-php` before writing any of
this by hand. It ships saved views and preferences for tables, the search endpoint, the
whole file manager backend and building blocks for HTML mails; with it installed, follow its skill `cape-development`
(`vendor/cape-ui/laravel-php/resources/boost/skills/cape-development/SKILL.md`). Without it,
propose installing it rather than rebuilding those endpoints. A table's rows endpoint is
always the application's own.

## Mail

An HTML mail is built from ready-made blocks, never from markup of your own. Read
`node_modules/@cape-ui/cape-ui/docs/mail.md` before writing one: all blocks, their parameters and a complete
mail. A report with many entries is a `document` with `compact: true`, holding a `statList` and a `listGroup` of
`listEntry` instead of tiles and cards.

- Node.js: `import * as mail from '@cape-ui/cape-ui/mail'`, then `mail.document({ … })`, `mail.card({ … })`.
  Every block takes one object; `String(block)` is the HTML. Install `mustache` beside the package.
- Laravel in PHP: the classes of `CapeUi\Laravel\Mail` in `cape-ui/laravel-php`, with the same names and
  parameters.
- Text is escaped on its own. `mail.html()` and `HtmlString` switch that off; never pass text from outside
  through them, such as an error message or a name.
- Pictures are embedded and addressed as `cid:<name>`, never as `data:`.
- Never write or change a Mustache template in an application.

## Blocks

Blocks are layout presets built from the components. They are not exported and not
imported: copy the folder into the project, rename it after the feature, and adapt it. Start
a new screen from a block whenever one fits; do not rebuild its structure by hand.

| Block | Copy from | Use it for |
| --- | --- | --- |
| Sign-in | `node_modules/@cape-ui/cape-ui/src/blocks/vue/sign-in/` | sign-in card with providers, password and two-factor step |
| List view | `node_modules/@cape-ui/cape-ui/src/blocks/vue/list-view/` | any list of records: scopes, search, filters, sort, columns, saved views, cards on small screens |
| Free view | `node_modules/@cape-ui/cape-ui/src/blocks/vue/free-view/` | any screen that is not a list: settings, a small dashboard, a form |
| Home | `node_modules/@cape-ui/cape-ui/src/blocks/vue/home/` | the opening page of a product or documentation site: hero, actions, feature cards |

After copying: replace the placeholder columns, fields and wording; keep the structure, the
order of the toolbar and the root element with `useViewWidth()`.

## Building a list

- `DEFAULTS` is the whole contract of a table: every key of the state, its starting value.
  Never add a key to the state afterwards.
- A key that must stay out of the request (columns, view mode, the saved-view reference)
  appears in `defaults` and in `clientOnly`.
- `filterKeys` are the keys counted by `activeFilterCount` and cleared by `resetFilters()`:
  filters only, never sort or page.
- A column shows by default only with `default: true` in its registry entry.
- `col-count` on `DataTable` must equal the visible columns; pass `columns.span.value`.
- `DataTable` styles its own header text, cell padding and row dividers. Write `<th>` and
  `<td>` bare; add a class only for what is special to that cell, such as `text-right` or
  `tabular-nums`.
- Rows that live in the page, with no server: hand `useDataTable` its own client through the
  `http` option, `{ get: async (url, { params }) => ({ data: { data: { rows, meta } } }) }`, and
  filter, sort and page inside it. A client resolves to `{ data: body }`, and the body is what a
  server would send, `{ data: { rows, meta } }`: hence `data` twice. `meta` is `{ paginated, total, page, perPage, lastPage, from, to }`.
- Toolbar order: search, standard filters, then on the right saved views, sort, columns,
  filter toggle, view mode.
- A filter in the toolbar is a `Combobox` with `variant="filter"` for one value, a
  `MultiSelect` for several and a `DateRangeField` with `variant="filter"` for a period. Each
  is tinted while it narrows the list and clears itself; none needs an "All" option.
- Select `variant` (`Combobox`, `SelectMenu`, `MultiCombobox`, `MultiSelect`, `TreeSelect`,
  `DateRangeField`), one line each:
  <!-- usage:select.variant -->
  - `field`: A value in a form
  - `filter`: Narrows a list; tinted while set
  <!-- /usage -->
  A filter is quiet while empty and takes the primary colour once a value is set. Never `filter`
  in a form.
  A smaller filter is `size="sm"`, a rounder one a `shape`; there is no variant for either.
- A block is a starting point, not a minimum. Drop the parts a small list does not need
  (saved views, column picker, filter panel, scopes) and keep the order of what remains.
- A list opens unfiltered and ships its empty state and skeleton from the first version.
- The root element of every view takes its width from `useViewWidth()` (or
  `useFilterPanelDock()`, which wraps it), never from a `max-w-*` class.
- After `views.save()` or `views.remove()` call `syncUrl()` so the address names the view.
- Two tables on one page each get a name as `url` (`url: 'orders'`), and the same `url` goes to
  their `useColumnPicker` and `useAutoMobileMode`.

## Placing the file manager

- `FileManager` on a page of its own needs nothing more: it owns the address, the history and the
  shortcuts of that page.
- Inside another page (a tab of a project, a panel beside a form) it takes `embedded` and stands
  in an element with a height. Never put it into another page without `embedded`.
- Below 768 pixels of its own width it switches to its phone form by itself. Never build a
  separate mobile view around it, and never hide it on small screens.

## Showing pictures

- `Gallery` shows every picture whole by default (`fit="ambient"`): that is `contain` with the
  bars beside the picture filled with the shades of its own edge. Leave `fit` unset unless the design asks for
  plain bars (`contain`) or for cropping every picture to the stage (`cover`).
- A picture is `{ src, thumb?, preview?, caption?, alt? }`. `src` is the full version, `thumb`
  the small one for strips, `preview` a version the page has already loaded. Pass `thumb` whenever the
  source has a small version: without it the strip downloads each full picture in sight to draw a small copy.
- A player of another site (YouTube, Vimeo) is an entry `{ type: 'embed', src, poster, caption? }` in the same
  list: `src` is the site's embed address, with its own parameter to start playing (`autoplay=1`), `poster` the
  still shown until someone starts it. An upright video, such as a Short, adds `aspect: '9 / 16'`; without it the
  player is 16:9. Never build an `<iframe>` of your own for it, and never a `type` named after a site.
- `openLightbox(images, { start, origin, labels })` shows pictures from a list of your own.
  `origin` is `(index) => DOMRect` of the thumbnail, so the picture grows out of it. A thumbnail that shows the
  picture whole with room beside it returns `{ left, top, width, height, fit: 'contain' }` instead. Pass the
  whole list and `start`, not only the clicked picture, so the viewer can step through them.
- A thumbnail that opens `openLightbox` takes `v-preload-image="image.src"`, so the full
  picture is loaded before the click, and its entry carries `preview` set to the thumbnail's
  address for the moment the full one is still on its way.
- The gallery does not read the translator. Pass wording through `labels`; `GALLERY_LABELS`
  holds the English originals to map through `t()`.

## Building any other view

- Open with data handed to the view; fetch only what a later interaction asks for.
- A notice that offers to undo carries `action: { label, run }` in `toast({ … })`; a retry or
  anything needed later stays in the page as well, since the notice leaves on its own.
- The save button waits for a change. A refused value is explained at its field through
  `FormField`'s `error`.
- Figures use `tabular-nums`. A figure that summarises something links to what it counts.
- A control that appears or disappears must not move what is below it.
