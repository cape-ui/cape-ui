# Changelog

Within 1.x a minor version may change options, events and class names. Such changes are listed here.

## Unreleased

- Under the shape `pill`, surfaces taller than a control keep corners of `0.75rem` at most instead of turning into
  ovals: `tinted` tabs, text areas, search hits and tips, navigation rows with a description, tooltips, `Skeleton`
  blocks and the previews of the file manager. `FileField` stays fully round. The other shapes look as before.
- The boxes of `ColumnPicker` have the corners of a `Checkbox`.
- A `Gallery`, `Lightbox` or `Thumbnails` with a hundred pictures and more stays smooth. Entries without a `thumb` show a
  small copy in the strip instead of the full picture, drawn on a `<canvas>` where an `<img>` stood before. The strip
  renders about 25 thumbnails instead of 81 and loads them once scrolling pauses.
  Large pictures are unpacked in a worker, those of another server too where it allows that with CORS headers.
- The ambient bars of a `Gallery` no longer hold up the page while a large picture is unpacked for them.
- The strip follows to a picture far away too, such as from the first to the last, and opens at the current one.

## 1.6.1

- A portrait, a panorama, a video or a player with bars beside it grows out of the place it has on the stage of a
  `Gallery` and returns into it. Before, it filled the whole stage and jumped to its size at the end.
- `origin` of `openLightbox` and `Lightbox` takes `fit: 'contain'` beside the rectangle, for a thumbnail that shows its
  picture whole.

## 1.6.0

- New mail blocks: `statList` for figures in narrow rows, `listGroup` for a framed list under a grey head, and
  `listEntry` for its entries.
- New option `compact` of the mail block `document`: the whole mail on one surface, with smaller headings and gaps.
  In it and in a `listGroup`, `badge`, `codeBlock`, `compactList` and text are drawn smaller on their own. Mails without
  the option look as before.

## 1.5.1

- The shine of a `ShimmerText` moves in fifteen steps a second instead of with every frame, which costs about half as much.
- The line that shows the time of a picture in the slideshow of the `Lightbox` costs about half as much to draw. It looks
  the same.

## 1.5.0

- New: building blocks for HTML mails under `@cape-ui/cape-ui/mail`: `document`, `header`, `heading`, `text`,
  `columns`, `statTile`, `image`, `card`, `badge`, `codeBlock` and `compactList`. They run on the server, need `mustache`
  beside the package, and share their templates with the packages of other languages.

## 1.4.0

- New: `ThemeSwitch`, and `<cape-theme-switch>` in HTML, offers "System", "Light" and "Dark" as three icons and
  reports `system`, `light` or `dark`. `ThemeToggle` stays as it is.
- New built-in icon `cape:outline:computer-desktop`.
- A `Modal` and the `Lightbox` no longer blur the page behind them; the modal dims it slightly more, the
  lightbox covers it completely. The browser recomputed the blur over the whole screen for every frame as long as
  anything moved, on the page or in the dialog.
- The toolbar of a `DataTable` no longer blurs what is behind it, as nothing ever is. It looks the same.
- The floating toolbar and footer of a `DataTable` are solid instead of blurred glass.
- The bars beside a picture in a `Gallery` are drawn once, as a soft gradient from the shades of its edge, instead of
  a strip of the picture the browser blurred live. An SVG picture gets them too.
- A `Gallery` on a page rendered on a server fills the bars beside a portrait or a panorama from the start. Before,
  they stayed plain when the picture had loaded before the scripts of the page. So did those of a second gallery
  with the same picture.

## 1.3.2

- A table in a `Prose` that is wider than a phone scrolls sideways on its own, and long
  inline code breaks; before, both pushed the whole page wider.
- A page rendered on a server no longer reports a hydration mismatch for the shortcut in the button of the search.

## 1.3.1

- A row of a `DataTable` with a single cell, such as an entry that unfolds, no longer answers the pointer. The tint
  lay over the whole unfolded entry and doubled a hover it had of its own.

## 1.3.0

- Bulk actions of a `DataTable` stand in a row of their own under the toolbar. Given `selection` from
  `useSelection`, the table shows how many rows are ticked, the buttons of the new `selection` slot, "Select all"
  and "Clear selection"; before, every page built this itself. Search and filters stay in reach.
- `<cape-data-table selectable>` shows the same row; before, its bar took the place of the toolbar.
- Ticked rows of `<cape-data-table>` stay ticked when the filter changes. Only "everything the filter finds" is
  let go of. `useSelection` takes `filter` for the same behaviour; give it wherever you give `matchedTotal`.
- "Select all" is not offered while rows are ticked that came from another filter, which it would have dropped.
- A row of a `DataTable` answers the pointer with a light tint, and a row with a ticked `SelectionBox` keeps the
  primary tint. A background class of your own on the row wins.
- The words ":count selected", "Select all :count" and "Clear selection" now come from the table in every
  framework and go through your translator.

## 1.2.1

- A row of a `NavTree` whose label or description is cut off grows to the right until it fits, on hover and on
  keyboard focus, over what stands beside the navigation. On a screen without hover the text wraps; before, it was
  cut off there too. The theme draws the surface of a grown row with `navTree.grown`.
- Heading and entry of a `NavTree` stand in a `cape-nav-tree__row`, marked by `data-grown` while it is grown.

## 1.2.0

- `NavTree` draws the sidebar of an application. A group and an item take an `icon`, an item a
  `description` as a second line and a `badgeVariant`. A group without a `label` has no heading and
  never folds; before, an empty label left an empty heading.
- The look of a `NavTree` is put together from settings that combine freely, as options or for the whole
  application under `navTree` in the theme: `listStyle` (`none`, `dots`, `line`, `branches`, `rings`,
  `bullets`), `highlight` (`none`, `soft`, `solid`), `highlightColor` and `textColor` (`primary`,
  `neutral` or any CSS colour), `groupSurface` (`none`, `filled`, `bordered`) and `headings` (`strong`,
  `muted`). Without them it looks as before.
- `closed` holds the keys of the folded groups of a `NavTree` and `update:closed` the next list, so an
  application can start with every group open and remember the state per person. `key` names a group
  independently of its label.
- `Badge` has the variant `filled`, for a count that waits for someone.
- In the theme, `navTree.items.active` holds only the weight of the current entry; its surface and colour
  come from `navTree.highlights`. Classes of your own in `items.active` still win over them.

## 1.1.7

- An embedded player takes its shape from `aspect` on its entry, such as `'9 / 16'` for an upright
  video, and stays 16:9 without it. On the stage it stands in a frame of that shape inside the
  unchanged stage, with the space beside it filled from the poster's edge under `fit="ambient"`;
  before, the player filled the stage and drew its own black bars, and the poster had grey ones.
- A video with a `poster` gets the bars of `fit="ambient"` from it on the stage, before and while it
  plays, instead of grey bars beside the poster and black ones beside the playing video. A video
  without a `poster` gets them from its first frame, drawn into two canvases with the hook
  `cape-gallery-ambient-edge`.

## 1.1.6

- `OptionStrip` shows an option's `count` as a badge, with the hook `cape-option-strip__count`.
  `collapsible` lets a strip span its container and, once the labels no longer fit, show only the
  icon and count of options with an `icon`, the label as tooltip; `data-collapsed` marks that state.
  Themes gain `count` in `optionStrip.sizes` and `countOn` / `countOff` in `optionStrip.variants`.

## 1.1.4

- The bars of `fit="ambient"` continue the picture's own edge, stretched and blurred, instead of two
  colours read from it. A picture from a server without CORS headers gets them too; its bars were grey.
  The stored `ambient` of an entry needs only `width` and `height` now; colours in it are ignored.
- While the pointer rests on a gallery, or the focus is inside it, <kbd>←</kbd> <kbd>→</kbd> step it.

## 1.1.3

- The gallery and the lightbox show a player of another site, such as YouTube or Vimeo: an entry
  `{ type: 'embed', src, poster }` shows its poster with a play badge and loads the player only once
  someone starts it, in the lightbox or, with `lightbox` off, on the stage. Stepping away unloads it.
  `isEmbed(item)` tells such an entry.

## 1.1.2

- On a phone the trash shows two-line rows, the original place and the day of deletion; a tap opens
  a sheet to put the item back or delete it permanently.
- On a touch screen the search window no longer shows its row of key hints.
- The lightbox keeps its counter, tools, caption, arrows and thumbnails readable over a white picture,
  zoomed in as well; they were white on white. A neighbouring picture no longer casts its shadow onto
  the one shown.
- The file manager's preview frames a picture with a thin line, so a white one stands out from the light
  background.

## 1.1.1

- On a touch screen the undo notice, the file manager's menus and the search button no longer show
  keyboard shortcuts.

## 1.1.0

- The file manager works on a phone. Narrower than 768 pixels, measured on the manager itself, it
  shows a header with the folder name as a switch to every place, two-line rows with a menu as a
  sheet, and selecting by holding a row with actions in a bar at the bottom. A tap opens; on a
  wide screen nothing changes.
- The built-in icon `cape:outline:ellipsis-vertical`.

## 1.0.0

- The package is called `@cape-ui/cape-ui`. Up to 0.1.0 it was `@aaix/cape-ui`; change the name in the install, the
  imports, the stylesheet and the CDN links.
- The primary colour is Cape's teal where an application sets none, as in the docs. It was blue; to keep
  blue, set `--color-cape-primary-50` to `-950`, see `docs/theming.md`.
- Stepping a video frame by frame moves one frame on a slow device too; it skipped several.
- A page from the CDN that also loads Tailwind CSS in the browser keeps the dark colours of the
  components, and knows the `cape-*` classes in its own markup.

## 0.1.0

First release.

- A core without a framework: controllers for state, keyboard, positioning and requests.
- Vue components for controls, forms, selects, dates, inline editing, overlays, layout, the data table,
  the gallery, the global search and the file manager.
- The same components as HTML elements.
- Both without a build from a CDN, one script per flavour.
- A theme of CSS variables and class tables, with dark mode.
- Contracts for the servers of the data table, the search and the file manager.

Known limits:

- The file manager is made for a pointer and a wide screen. On a phone it is of limited use.
