---
title: DataTable
group: Data
order: 1
description: The shell of a server-driven list, with the state that feeds it.
---

# DataTable

The shell of a server-driven list: toolbar, header, skeleton, empty and error states and pagination. The table state behind it fetches the rows; the columns and the rows themselves stay with the application.

```js
import { DataTable, SelectionBox, useDataTable, useSelection } from '@cape-ui/cape-ui/vue';
```

## Examples

The examples have no server. Each one hands the table state a request client that answers from memory after a short pause, through the `http` setting; an application leaves that setting out and the requests go through the client it [provided](/installation#the-request-client).

```example data-table/Orders
A complete list
The parts of a data table: the `toolbar` slot with search and filters, the `head` slot with the column headers, the rows in the default slot, the `empty` slot, and the built-in `Pagination` underneath. `mode` is `table`, `cards` or `list`; `loading` shows the skeleton and `error` the error state. Search for something that does not exist to see the empty state.
```

```example data-table/BulkShip
Selection and a bulk action
The selection collects the ticked rows and `SelectionBox` draws the boxes. The actions stand in a row of their own under the toolbar, so a person can search and go on ticking. With a full page ticked, the row offers every match of the filter; the action then sends the filter instead of the ids.
```

## Notes

- `col-count` must equal the number of header cells, or the skeleton and the empty state do not span the table.
- Every key of the state is declared in `defaults` and mirrored into the address bar, so a list can be linked to and the back button undoes a filter.

## Building a list view

The data table owns the part of a list view that is the same in every list: fetching, state,
the URL, the shell around the rows, the toolbar controls, pagination, selection and saved
views. The part that differs in every list stays with the application: the page header, the
tab strip, the columns, the rows, the filters that make sense for the data, and the rules of
the domain. The data table never renders a cell.

A list view has two halves:

- **A server endpoint** answers `GET` requests with rows and pagination metadata. It receives
  every state key as a query parameter. The request and the answer are described in the
  [datagrid contract](/contracts/datagrid#rows); the optional Laravel package
  [`cape-ui/laravel-php`](https://github.com/cape-ui/laravel-php) implements it.
- **A view** declares its state as one `defaults` object and renders the result through
  `DataTable`. The request, the debounce, the URL, the history and the race guard follow from
  `defaults`; the skeleton, the empty state, the error banner and the floating bars follow
  from the `rows`, `meta`, `loading` and `error` the shell receives.

This page describes how all of it behaves. The code is in the guide of your framework:

<DocGuide topic="lists" />

## Table state

The table state turns one `defaults` object into everything a list needs: the request, the
state, the URL, the history and the search debounce.

### Declaring the state

```js
const DEFAULTS = {
    // Table state
    q: '', sort: 'created_at', dir: 'desc', page: 1, perPage: 30,
    // Filters: one key per URL parameter
    status: '', brand: 0, created_from: '',
    // View-only state: in the URL, never sent
    cols: 'number,customer,total', mode: 'table',
};

const settings = {
    defaults: DEFAULTS,
    filterKeys: ['status', 'brand', 'created_from'],
    filterParams: ['status', 'brand', 'created_from'],
    clientOnly: ['cols', 'mode'],
};
```

`defaults` is the contract. Declare the full shape up front: a key added to the state later is
missing from the request and from the URL.

| Setting | Default | Purpose |
| --- | --- | --- |
| `defaults` | `{}` | Every state key with its default. Decides what is sent and what is mirrored to the URL. |
| `initial` | `{}` | A starting state the application already knows, merged over `defaults`: a remembered column choice, for example. |
| `filterKeys` | `[]` | The keys counted by `activeFilterCount` and cleared by `resetFilters()`. Filters only, never `sort`, `page` or `perPage`. |
| `filterParams` | `[]` | Keys that travel as `filter[key]` in the request and the URL. Others go bare. |
| `clientOnly` | `[]` | Keys kept in state and URL but never sent. Columns, view mode, an expanded row, the saved-view reference. |
| `searchKey` | `'q'` | The key `onSearchInput()` writes. |
| `searchDelay` | `350` | Debounce for the search, in milliseconds. |
| `url` | `true` | `true` mirrors the state into the query string under the bare keys. A name prefixes them (`orders.q`, `orders.page`), which two tables on one page need so each keeps its own; give the [column choice](/components/column-picker?tab=code#the-column-choice) and the [automatic list mode](#automatic-list-mode) the same name. `false` leaves the address bar alone. |
| `http` | the provided client | A request client with `get(url, { params })`. See [Requests](#requests). |
| `restore` | `true` | Whether rows of earlier views are taken from and handed to the application's view-state keeper. See [Remembered views](#remembered-views). |

Four names are fixed: `page`, `sort`, `dir` and `perPage`. The methods below read and write
them by name.

::: warning A filter has several homes
`defaults`, `filterKeys`, `filterParams` if it travels as `filter[]`, and the server, which
has to accept and validate it. Miss one and the filter stops working.
:::

### What it returns

| | Meaning |
| --- | --- |
| `state` | The current state. Read it in the view; write it directly only when a method below does not fit. |
| `rows` | The `rows` array of the last response. |
| `meta` | The `meta` object of the last response. |
| `payload` | The whole `data` object of the last response: tab counts, groups, aggregates. |
| `loading` | `true` while a request is in flight. |
| `error` | `true` after a failed request, until the next request starts. |
| `activeFilterCount` | How many `filterKeys` differ from their default. |

| Method | Effect |
| --- | --- |
| `fetchData()` | Sends the request for the current state. **Call it once the view is on screen**; the table does not fetch by itself. |
| `reload({ resetPage, push })` | Writes the URL and fetches. `resetPage: true` goes back to page 1 first, `push: false` replaces the history entry instead of adding one. |
| `syncUrl({ push })` | Writes the state into the address bar without fetching. This is how a client-only change becomes a deep link. |
| `onSearchInput(value)` | Writes the search key, debounces, resets to page 1, fetches without a new history entry. |
| `clearSearch()` | Empties the search and fetches. |
| `setFilter(key, value)` | Writes one key, resets to page 1, fetches. |
| `resetFilters(keys?)` | Restores the defaults of `filterKeys`, or of the keys given; fetches only if something changed. |
| `setSort(field)` | The same field toggles `dir`; a new field sorts descending. Resets to page 1. |
| `goToPage(page)` | Fetches that page. |
| `setPerPage(value)` | Changes the page size and resets to page 1. |

### Requests

The table sends `GET` to the data URL with every key of `defaults` as a query parameter,
except those in `clientOnly`. Keys in `filterParams` travel as `filter[key]`:

```text
GET /api/invoices?q=acme&filter[status]=open&sort=created_at&dir=desc&page=2&perPage=30
```

The server answers with `{ data: { rows, meta, … } }`:

```json
{
    "data": {
        "rows": [{ "id": 1, "number": "INV-1001", "customer": "Atoll GmbH", "total": "120.00", "status": "open" }],
        "meta": { "paginated": true, "total": 240, "page": 1, "perPage": 30, "lastPage": 8, "from": 1, "to": 30 }
    }
}
```

The full shape is in the [datagrid contract](/contracts/datagrid#rows).

Requests go through the request client the application provided, see
[The request client](/installation#the-request-client). One table can use another client
through the `http` setting:

```js
import { createHttpClient } from '@cape-ui/cape-ui';

const http = createHttpClient({ headers: { 'X-Tenant': tenantId } });
```

A client of your own resolves to `{ data: body }`, where `body` is what the server would send. Rows
that live in the page are therefore handed over as `{ data: { data: { rows, meta } } }`:

```js
const http = { get: async (url, { params }) => ({ data: { data: { rows: pageOf(params), meta } } }) };
```

#### Errors

Any response outside 2xx is a failure: `error` turns `true`, the rows are cleared, and
`DataTable` shows its banner with a retry button. A validation error is no exception, so a
server should fall back to a default for a bad `sort` or `page` rather than refuse the
request.

#### Requests in flight

Every fetch carries a running number. When a slow response arrives after a newer request was
sent, it is discarded whole (rows, meta and payload), so a fast typist never sees an older
result land on top of a newer one. Requests are not aborted; the guard is what makes them
safe.

While a request runs with rows already on screen, the rows stay and the shell shows a thin
progress bar instead of a skeleton. The skeleton appears only when there is nothing to keep.

### The URL

The state is written to the query string, but only the keys that differ from their default. A
pristine list has a clean URL; a filtered one carries exactly the filter:

```text
/invoices?status=open&sort=total&dir=desc&page=3
```

Booleans are written as `1` and `0`. Keys in `filterParams` appear as `filter[status]`, with
the brackets left readable. Query parameters the table does not own are left alone, and so is
a section of the page at its end (`/invoices#summary`).

When the view opens, a non-empty query string is applied over the state, so a shared link
beats `initial`, and both beat `defaults`. Numbers are coerced from the string, booleans
compare against `'1'`.

The back and forward buttons work: the table reads the query string again and fetches.
`reload()` pushes a history entry by default; typing in the search replaces the current one,
so a search does not leave one entry per pause. A bare `syncUrl()` replaces the entry as well.

### Remembered views

The table keeps the rows of the last six views it fetched, a view being one combination of
tab, filters, sort and page. Switching back to a view seen before paints those rows at once
and the fetch replaces them in place. A `reload()` of the view already on screen keeps the
rows it shows instead: a row the view removed or changed in place stays that way until the
answer replaces it.

In an application whose router swaps pages without a reload, the table can also survive
leaving the page. When the application provides a [view-state keeper](/installation#view-state),
the table registers that set under its data URL and takes it back when it opens again, so a
back step shows the list as it was left instead of a skeleton. The URL always decides which
view opens; the remembered set only supplies the rows for it.

With a keeper that names a `navigateEvent`, a history step that changes nothing but the
table's own parameters stays with the table: it cancels the router's event and answers the
step itself. A step that also changes a parameter the table does not own is left to the
router.

`restore: false` keeps a table out of the keeper: nothing is registered and nothing is taken
back. The recall of views seen since the table was opened stays.

### Client-only state

A view toggle the server does not care about, such as the visible columns, the card size or
table versus cards, goes in `defaults` *and* in `clientOnly`. It then lives in the state and
the URL like everything else, but the endpoint never sees it:

```js
function setMode(mode) {
    state.mode = mode;
    syncUrl();
}
```

`syncUrl()` makes the current view linkable. Storing the choice per person is the
application's call, see [Storing the choice](/components/column-picker?tab=code#storing-the-choice).

### Changing several keys at once

Mutually exclusive filters, a tab that also resets a sort, a preset that sets three keys:
change `state` directly, then reload **once**:

```js
function applyPreset(preset) {
    state.status = preset.status;
    state.created_from = preset.from;
    state.sort = 'created_at';
    reload({ resetPage: true });
}
```

Calling `setFilter()` three times would send three requests, two of which the race guard
throws away.

## The shell

`DataTable` is the shell: the card, the toolbar area, the table with its header and rows, the
states between them and the pagination below. Page headers, tabs and side panels go around
it; columns, rows and cards go into its slots. Extra classes and attributes land on the card.

```vue flavour=vue
<DataTable
    :rows="rows"
    :meta="meta"
    :per-page="state.perPage"
    :col-count="4"
    :loading="loading"
    :error="error"
    @retry="reload()"
    @page-change="goToPage"
    @per-page-change="setPerPage"
>
    <template #toolbar>…</template>
    <template #head>…</template>
    <InvoiceRow v-for="row in rows" :key="row.id" :row="row" />
    <template #empty>No invoices match your search.</template>
</DataTable>
```

```html flavour=html
<!-- The element holds the table state itself; the row in the template is the pattern of every row. -->
<cape-data-table src="/api/invoices" sort="number" search-placeholder="Search invoices" empty-label="No invoices match your search.">
    <table>
        <thead>
            <tr><th sort="number">Number</th><th sort="customer">Customer</th><th sort="total" numeric>Total</th></tr>
        </thead>
        <tbody>
            <template>
                <tr><td>{number}</td><td>{customer}</td><td>{total}</td></tr>
            </template>
        </tbody>
    </table>
</cape-data-table>
```

### The three states

Every list has them from the first day.

**Loading.** With no rows yet, a skeleton in the shape of the table: as many rows as
`skeletonRows`, cells shaped by the skeleton classes. With rows on screen, a thin progress bar
at the bottom of the card, and the rows stay put.

**Empty.** The `empty` slot, in a full-width cell. Say why, and offer the way out: where a
filter matched nothing, a button that calls `resetFilters()` and `clearSearch()`.

**Error.** A banner with the message and a retry button that emits `retry`. The toolbar stays
usable, so a person can change the filter that produced the failure.

### View modes

`mode` switches what the shell renders below the toolbar:

| Mode | Renders | Sorting |
| --- | --- | --- |
| `table` | `<table>` with `head` and the default slot | `SortButton` in the header and `SortMenu` in the toolbar |
| `cards` | An auto-fill grid of the `cards` slot, `cardsMinWidth` per column | `SortMenu` in the toolbar |
| `list` | A divided stack of the `list` slot | `SortMenu` in the toolbar |

Toolbar, error banner and pagination are the same in every mode. Keep `mode` as a
[client-only](#client-only-state) state key and switch it from an `OptionStrip` in the
toolbar; on a phone the [automatic list mode](#automatic-list-mode) switches to `list` by
itself.

### Floating bars

A long list scrolls its pagination off the screen. `floatingFooter` lifts it into a glass pill
that follows the viewport once the original would leave it. The page keeps its own scroll, and
the original stays in place so nothing shifts.

`floatingToolbar` does the same for the toolbar. Use it sparingly: a second toolbar hovering
over the rows adds clutter.

A bar floats only where `floatingBreakpoint` matches, only while enough of the table is still
on screen, and only when it has content. `floatingFooter` in a view that does not paginate
produces nothing.

An application shell with a sticky header of its own sets the offsets once, as CSS custom
properties on an ancestor, so no view has to know what floats above it. They replace
`floatTopOffset` and `floatBottomOffset`:

```css
.app-main {
    --table-float-top: 76px;
    --table-float-bottom: 12px;
}
```

### Fixed height

The other answer to a long list: a table that lives in a region of a set size rather than on
a page that scrolls. `fixedHeight` gives the card a height of its own and lets the rows scroll
inside it. The toolbar above, the column header at the top of the scroll region and the
pagination below all stay on screen.

| Value | Effect |
| --- | --- |
| `true` | Takes the room left below the card's top edge, so the table ends at the bottom of the window. Re-measured on resize; never below 240px. |
| a number | That many pixels. |
| a string | Used as it is, for example `'45vh'` for two tables sharing a screen. |

The floating bars switch themselves off; a table that never leaves the screen has nothing to
lift. Off by default: a list normally scrolls with its page.

## Toolbar

The controls keep one order, so a reader finds each in the same spot in every table:

| Place | Control | Component |
| --- | --- | --- |
| 1 | Search, always there | `SearchInput` |
| 2 | Standard filters, the two to four almost every reader reaches for | [`Combobox`](/components/combobox) |
| 3 | Quick filters behind a divider, optional | `OptionStrip`, `variant="pills"`, `multiple` |
| 4 | Any other one-of-many choice, optional | `OptionStrip` |
| 5 | Saved views; opens the cluster on the right | [`ViewProfileMenu`](/components/view-profile-menu) |
| 6 | Sort | [`SortMenu`](/components/sort-controls) |
| 7 | Columns, in `table` mode | [`ColumnPicker`](/components/column-picker) |
| 8 | Filter toggle, with a [`FilterPanel`](/components/filter-panel) | `IconButton` |
| 9 | View mode, always last | `OptionStrip`, `variant="segmented"` |

- **A quick filter is a pill** that switches on and off on its own. The strip has no "All"
  option, because no pill set already means all.
- **Advanced filters** such as date ranges, thresholds and cross-cutting flags live in the
  `FilterPanel`. Show `activeFilterCount` beside its toggle.
- **A list opens unfiltered.** Dropdown and quick filters start empty; another default is the
  exception.
- **Every control is 36px tall** (`size="lg"` on the icon buttons), so the row reads as one
  line.

### `Combobox`

Three things matter when the select is a filter:

- **`emptyValue` must match the filter's default** in `defaults`. It defaults to `0`; pass
  `""` for a string filter, or clearing writes `0` into the state and the URL.
- **`variant="filter"`** tints the trigger while a value is set, so an active filter is
  visible at a glance. The default `field` variant is for forms.
- **Long lists** set `fetchOptions` and `selectedLabel`, so the options come from the server
  per search and a deep-linked value outside the preloaded list still shows its name.

### Icons

The toolbar icons are built-in glyphs, so a list can add the same ones by name without
redrawing them:

`cape:solid:search`, `cape:solid:filter`, `cape:solid:columns`, `cape:solid:sort`, `cape:solid:views`,
`cape:solid:star`, `cape:solid:mode-table`, `cape:solid:mode-cards`, `cape:solid:mode-list`,
`cape:solid:chevron-right`. Each takes its size and colour from the caller's classes.

## Tabs and groups

Two shapes a list often takes beyond rows: scopes above the table with a count each, and
headers between rows that sum up what follows. Both come from the server and are drawn by the
view; everything the server puts into `data` beside `rows` and `meta` reaches it as
`payload`. The view should not make a second request for it.

### Tabs

A tab is a filter with a different shape. It is a key in `defaults`, and it is switched by
writing the state and reloading:

```js
const DEFAULTS = { tab: 'active', q: '', sort: 'created_at', dir: 'desc', page: 1, perPage: 30 };

function setTab(tab) {
    state.tab = tab;
    reload({ resetPage: true });
}
```

The counts come back with every response, in `payload`:

```json
{
    "data": {
        "rows": [],
        "meta": {},
        "tabs": { "active": 12, "unpaid": 3, "shipped": 40, "all": 55 }
    }
}
```

The strip is the [`Tabs`](/components/tabs) component, placed above the `DataTable`. Because
`tab` is state like any other, it is in the URL, a deep link opens the right scope, and a
saved view can include it.

### Groups

Group headers are rows the server interleaves or describes, and the view draws in the default
slot. Two ways to carry them:

**Grouped rows.** The server returns `payload.groups`, each with a key, a label, its
aggregates and the rows that belong to it. `DataTable` decides between skeleton, rows and
empty state from `rows`, so keep `rows` filled as well, or pass the flattened group rows.

```json
{
    "groups": [
        { "key": "2026-12-01", "label": "1 December", "count": 2, "total": 340, "rows": [] }
    ]
}
```

**A flag on the row.** For a flat list, the server marks the first row of each group, for
example with `group_start`, and the view draws the header before it.

Either way the rows keep paginating as usual. A group that straddles a page boundary continues
on the next page with a fresh header.

::: tip Sorting and grouping agree
A group header only makes sense while the rows are sorted by the grouping key. Tie the two
together: when the person sorts by another column, the server returns no groups, and the
view draws none.
:::

## Selection and bulk actions

A selection is a promise about a set of rows. On one page it is a list of ids; across a
filtered result of ten thousand rows it cannot be, so the selection knows two scopes and
lets a bulk action describe the set the same way the filter does.

- **`page`** is the default. Ticked rows are collected by id in `ids` and stay ticked across
  searches, filters and pages.
- **`matching`** means "everything the filter answers with". Instead of ids, the selection
  collects the rows the person ticked *off* in `excludedIds`. `count` is the matched total
  minus those exclusions. Another filter lets go of it, because it would then mean other rows.

### The selection

It is made from the rows on screen and takes three settings:

| Setting | Default | Purpose |
| --- | --- | --- |
| `key` | `'id'` | The row property that identifies a row. |
| `matchedTotal` | `null` | How many rows the current filter matches, usually `meta.total`. Without it the matching scope cannot count and stays unavailable. |
| `filter` | `null` | The search and filters the rows are asked for with. Give it wherever `matchedTotal` is given: it is how the selection learns that "everything" would now mean other rows. |

| Returns | Meaning |
| --- | --- |
| `scope` | `'page'` or `'matching'`. |
| `isMatchingScope` | Whether the scope is `matching`. |
| `canSelectMatching` | `true` when the result has more rows than the page shows and no row was ticked under another filter. |
| `matched` | The matched total, as a number. |
| `ids` | The ticked ids; empty in matching scope. |
| `excludedIds` | The unticked ids; empty in page scope. |
| `count` | How many rows the selection describes. |
| `any` | Whether anything is selected. |
| `allOnPage`, `someOnPage` | For the header checkbox, checked and indeterminate. |
| `has(id)`, `set(id, on)`, `toggle(id)` | Per row. |
| `togglePage()` | Ticks or unticks the whole page. In matching scope, unticking a fully included page clears the selection. |
| `selectMatching()` | Switches to the matching scope. |
| `selectPage()` | Back to the page scope with the page ticked. |
| `remove(id)` | Unticks one row. |
| `clear()` | Drops the selection and returns to the page scope. |
| `filterChanged()` | What `filter` calls by itself; for a page that keeps its filter elsewhere. |

`SelectionBox` is the checkbox for a row or the header. It stops the click from reaching the
row, so a selectable row can still open on click.

### The row for bulk actions

Given the `selection`, the table shows a row of its own between the toolbar and the headings as
soon as anything is ticked: the count, the actions from the `selection` slot and "Clear selection".
When the page is fully ticked and the result is larger than the page, it offers the rest as well.

The toolbar stays as it is. A person ticks a few rows, searches for others and goes on ticking, so
a bulk action never replaces the search and never stands beside it.

### Sending the selection

Cape has no bulk endpoint of its own; the action and its address are the application's. Send
the selection the way it was made. In the matching scope that means the **same filter
parameters** the data request sent plus the exclusions, so the server can run the same query
again and skip the excluded ids. It never receives ten thousand ids:

```json
{
    "scope": "matching",
    "ids": [],
    "excludedIds": [17, 42],
    "filter": { "status": "open" },
    "q": "acme"
}
```

The selection describes a result. If the result changed between selecting and acting, the
action follows the data. Say so in the confirm when that matters.

### Rows under the pointer

A row answers the pointer with a light tint, and a row whose `SelectionBox` is ticked keeps the
primary tint. Both come from the table. A row that spans columns with `colspan`, such as a group
heading, does not answer the pointer, nor does a row with a single cell, such as an entry that
unfolds; what stands in it brings its own hover. A background class of your own on the row wins.

## Responsive behaviour

A list designed for a wide screen does not shrink into a phone; it changes shape.

### View width

Every list takes the one [maximum width](/styling#the-root-element) all views share instead of
a `max-w-*` class of its own. The same measure reports the room the view actually has, which
is the honest meaning of "narrow": a folded-out sidebar and a zoomed page take room away
exactly as a smaller screen does. Prefer it over media queries, and where a `max-sm:` utility
is used anyway, hold both to the same number.

### Automatic list mode

Rows of a table do not fit a phone; the same rows as a list do. The automatic list mode
switches `state.mode` when the screen crosses a breakpoint and back when it returns. `state`
needs a `mode` key, declared in `defaults` and `clientOnly`.

| Setting | Default | Purpose |
| --- | --- | --- |
| `state` | required | The table state. |
| `key` | required | A name for this list in `sessionStorage`. |
| `breakpoint` | `'(max-width: 767px)'` | The media query that means narrow. |
| `narrow` | `'list'` | The mode to switch to. |
| `wide` | `null` | The mode to return to when none was active before. |
| `remember` | `false` | Keep the last wide mode in `sessionStorage`, so it survives a reload on a narrow screen. |
| `url` | `true` | The table's `url` setting. With a name, only that table's `mode` parameter counts as a choice. |

| Returns | Meaning |
| --- | --- |
| `isNarrow` | Whether the breakpoint matches. |
| `markChosen()` | Records that the person picked a mode themselves. |
| `trackWideChoice(mode)` | Records a mode other than `narrow` as the one to return to. |

A mode the person picked themselves, through `markChosen()` or a `mode` parameter in the
URL, is respected: the switch on arrival is suppressed for that browser session. Crossing the
breakpoint afterwards still switches. The `list` mode renders the `list` slot of `DataTable`,
see [View modes](#view-modes).

### The toolbar with no room

A toolbar of seven or eight controls reads as one line on a wide screen; at 390px it would
wrap into three rows. Narrow, collapse it to **one row of icons** instead:

- **Search** takes a row of its own below the icons (`max-sm:order-1 max-sm:basis-full` on
  the `SearchInput`).
- **Standard filters** move into the `FilterPanel` (`max-sm:hidden` on the comboboxes); its
  `tabs` slot tells the standard set from the advanced one.
- **The view-mode strip goes.** The automatic list mode has already decided the mode.
- **Sort, views, columns and the filter toggle stay.** They are icon buttons at `size="lg"`
  already.
- **The rows bleed:** a negative margin on the `DataTable` plus `bleed`.
- **The tab strip keeps its tabs and loses its words:** `icon-only` on `Tabs` shows the icon
  of every tab that has one.

Floating bars are off below `floatingBreakpoint` (768px by default); the pagination stays at
the end of the list, where a phone reader expects it.

## Translated strings

These are the English source strings the components of a list pass through the translator.
Add the ones you need to your translations:

```
Could not load data · Retry · of · page · Per page · Page · First page · Previous · Next · Last page
Columns · Reset columns · Sort by · Asc · Desc · Filters · Minimize · Clear search
Views · Save view · Save as new · Save changes · Rename · Delete · Reset view · Shared with you
Your views · unsaved · Name this view · No saved views yet. Apply filters or change the sort order, then save the current view.
Set as default · Unset default · Default view
:count selected · Select all :count · Clear selection
```

The table in HTML builds its own toolbar and passes these too:

```
Select page · Select row · Reset filters
View · Table · Cards · List · Could not save this view
```

## API

```api
datagrid/DataTable
datagrid/SelectionBox
```
