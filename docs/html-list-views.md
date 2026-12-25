---
description: 'The markup of a whole list in HTML: rows, sorting, filters and selection.'
---

# List views in HTML

How a list view is put together in a plain page: rows from a server, search, filters, sorting
and pages, written as markup. How each part behaves is on the page of its component; this page
shows how to write it. The two files every page loads are on [HTML elements](/elements).

## Quickstart

`<cape-data-table>` takes an ordinary table. Its body holds one row in a `<template>`: the
pattern every row of the server is drawn after.

```html flavour=html
<cape-data-table src="/api/invoices" sort="created_at" dir="desc" per-page="30"
                 search-placeholder="Search invoices…"
                 empty-label="No invoices match your search.">

    <cape-combobox slot="toolbar" name="status" placeholder="Status" variant="filter">
        <option value="open">Open</option>
        <option value="paid">Paid</option>
        <option value="overdue">Overdue</option>
    </cape-combobox>

    <table>
        <thead>
            <tr>
                <th sort="number">Number</th>
                <th sort="customer">Customer</th>
                <th>Status</th>
                <th sort="total" numeric>Total</th>
            </tr>
        </thead>
        <tbody>
            <template>
                <tr>
                    <td><a href="/invoices/{id}">{number}</a></td>
                    <td>{customer}</td>
                    <td><cape-badge variant="{status_tone}">{status_label}</cape-badge></td>
                    <td>{total}</td>
                </tr>
            </template>
        </tbody>
    </table>
</cape-data-table>
```

Typing searches after a short pause, the status filter goes back to page one, the column
headings sort, the address follows every change, and the back button undoes it. No script is
needed.

The address in `src` answers as the [contract](/contracts/datagrid#rows) describes, the same
for every framework. For the table above it is asked for

```text
GET /api/invoices?q=&status=&sort=created_at&dir=desc&page=1&perPage=30
```

and answers

```json
{
    "data": {
        "rows": [{ "id": 1, "number": "INV-1001", "customer": "Atoll GmbH", "status_label": "Open", "status_tone": "warning", "total": "120.00 €" }],
        "meta": { "paginated": true, "total": 240, "page": 1, "perPage": 30, "lastPage": 8, "from": 1, "to": 30 }
    }
}
```

A table without a `<template>` works on the rows written in the page instead, see
[Selects and tables](/elements#selects-and-tables).

## The pattern of a row

The pattern is one `<tr>` with a cell per heading. `{name}` stands for a field of the row and
`{customer.name}` for a nested one, in text and in attributes.

- **Values stay text.** What the server sends is never read as markup. An address that would run a
  script is left out, and so is a handler such as `onclick` with a placeholder in it.
- **An attribute that is one placeholder follows a yes or no.** `disabled="{locked}"` is there where
  `locked` is `true` and gone where it is `false` or `null`; `hidden="{is_paid}"` hides a node
  in some rows.
- **The pattern does not calculate.** It has no conditions, loops or formats. The server sends what is
  shown: a price with its currency, a date as it is read, the variant of a badge.
- **Elements work in it** as anywhere else in the page.

The same patterns draw the options of a select and other places that differ per entry, see
[Patterns](/elements#patterns). A select inside a row may have one of its own: a field of the row is filled in there first.

Placeholders have single braces, so a template language that reads double ones, such as Blade or
Twig, leaves them alone.

## Columns

| On a `<th>` | Effect |
| --- | --- |
| `sort="total"` | A click sorts by that field, on the server. |
| `numeric` | Aligns the column to the right, with figures of equal width. |
| `name="city"` | What the column is called in the address and in a stored choice. Without it the field of `sort` is. |
| `locked` | With `column-picker`: the column cannot be hidden. |
| `optional` | With `column-picker`: the column is hidden at first. |

`sort` and `dir` on the element itself say how the list is sorted at first.

`column-picker` on the element adds a button that shows and hides columns. The choice is kept in
the address. To keep it for the next visit, store what `columns-change` tells and write it back as
`remembered-columns`:

```html
<cape-data-table src="/api/orders" column-picker remembered-columns="city,-carrier">…</cape-data-table>

<script>
    const table = document.querySelector('cape-data-table');
    const http = Cape.createHttpClient();

    table.addEventListener('columns-change', (event) => http.send('/api/preferences/orders', 'PATCH', { columns: event.detail }));
</script>
```

## Filters

Every field with a `name` in `slot="toolbar"` filters: a select, a date field, a switch or a native
`<input type="checkbox">`. Its value is sent under that name, several values separated by
commas, a span of days as `from,to`, a switch that is on as `1`, and nothing chosen as an empty text.

A field may start with a value. The list then opens filtered by it, and the address names the
filter only once it differs.

Filters that fewer readers need go into `slot="filters"`. The toolbar then has a button that opens
them in a panel: beside the table where there is room, over it where there is not.

```html
<cape-data-table src="/api/orders">
    <div slot="filters" class="grid gap-4">
        <cape-form-field label="Ordered">
            <cape-date-range-field name="ordered"></cape-date-range-field>
        </cape-form-field>
    </div>
    …
</cape-data-table>
```

## Cards and lists

The same rows can be drawn another way. A `<template slot="cards">` holds the pattern of a card, a
`<template slot="list">` that of an entry in a list; each holds one node, filled as a row is.

```html
<cape-data-table src="/api/boats" cards-min-width="220px">
    <table>…</table>

    <template slot="cards">
        <cape-card href="/boats/{id}">
            <strong>{name}</strong>
            <span>{length} m</span>
        </cape-card>
    </template>

    <template slot="list">
        <a class="flex justify-between px-4 py-3" href="/boats/{id}"><span>{name}</span><span>{length} m</span></a>
    </template>
</cape-data-table>
```

With more than one pattern the toolbar has a switch between them, and a sort menu where there are
no headings to click. `mode` says which one comes first. On a phone the list is shown by itself,
or the cards where there is no list. A page that needs no table leaves its body empty and keeps the
headings for the sort menu.

## The address

Search, filters, sorting and page are kept in the address of the page, so a view can be shared as
a link. Two tables on one page need a name each, which then stands in front of every entry
(`?orders.page=2`); `url="false"` leaves the address alone.

```html
<cape-data-table src="/api/orders" url="orders">…</cape-data-table>
```

## Saved views

With `views-url` the toolbar has a menu that saves search, filters, sorting, page size and columns
under a name. Write the views this person saved before into `views`; the one with `is_default`
opens with the page.

```html
<cape-data-table src="/api/orders" views-url="/api/orders/views"
    views='[{ "ref": "v7", "name": "Returns", "is_default": false, "payload": { "status": "returned" } }]'>…</cape-data-table>

<cape-toast-host></cape-toast-host>
```

| Request | Meaning | Body |
| --- | --- | --- |
| `POST` to `views-url` | Save a new view. | `name`, `payload` |
| `PATCH` to one view | Rename it, replace it, or make it the default. | `name`, `payload` or `is_default` |
| `DELETE` to one view | Delete it. | |

One view is at `views-url` followed by its `ref`; `view-url="/views/__REF__"` names another
address. Every answer carries the complete list as `{ "data": { "profiles": [ … ] } }`, the one to
a new view also the view itself as `profile`. A refusal shows as a toast, which needs the toast host.

The open view is part of the address. When the link of somebody else's view is opened, write that
view into `shared-view`, with `"owned": false`.

## Selection and bulk actions

`selectable` puts a box in front of every row. Once one is ticked, a row appears under
the toolbar: how many are ticked, your buttons from `slot="selection"`, and a way to let go of them.
With a full page ticked it also offers everything the filter finds, on pages never opened too.

Ticked rows stay ticked while a person searches, filters and turns pages, so a choice can be put
together from several searches. Only "everything the filter finds" is let go of when the filter changes.

```html
<cape-data-table id="invoices" src="/api/invoices" selectable>
    <cape-button slot="selection" id="remind" variant="secondary">Send reminder</cape-button>
    …
</cape-data-table>

<script>
    const table = document.getElementById('invoices');
    const http = Cape.createHttpClient();

    document.getElementById('remind').addEventListener('click', async () => {
        await http.send('/api/invoices/remind', 'POST', table.selection);

        table.clearSelection();
        table.reload();
    });
</script>
```

`selection` holds the choice the way it was made: `count`, `scope`, `ids`, `excludedIds` and the
`filter` it was made under. With the scope `page` the `ids` are meant; with `matching` every row the
`filter` finds except the `excludedIds`, see [The selection](/components/data-table?tab=code#the-selection).
A row is told from the others by its `id`; `row-key` names another field.

Cards and lists have no box of their own. Put one into the pattern and let it call `select`:

```html
<cape-selection-box cape-change="select" label="Select {name}"></cape-selection-box>
```

## What a script can ask for

```js
const table = document.querySelector('cape-data-table');

table.reload();
table.resetFilters();

table.addEventListener('loaded', (event) => showCounts(event.detail.counts));

table.addEventListener('click', (event) => {
    if (event.target.closest('.cancel')) {
        cancel(table.rowOf(event.target).id);
    }
});
```

| | Meaning |
| --- | --- |
| `reload()` | Asks for the rows of the page shown now again. |
| `resetFilters()` | Empties the search and every filter. |
| `rowOf(node)` | What the server sent for the row a node stands in. |
| `selection`, `clearSelection()` | The ticked rows, and letting go of them. |
| `selection-change` | Told when a row is ticked or unticked, with the `selection` in `detail`. |
| `columns-change` | Told when columns are shown or hidden, with the choice as a short text in `detail`. |
| `loaded` | Told after every answer, with everything the server sent in `detail`. |

Requests go through the client set with [`Cape.configure({ http })`](/elements#setup), where an
application adds its headers:

```js
Cape.configure({ http: Cape.createHttpClient({ headers: { 'X-Tenant': 'harbour' } }) });
```
