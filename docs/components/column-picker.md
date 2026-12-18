---
title: ColumnPicker
group: Data
description: Lets the reader choose which columns a table shows.
---

# ColumnPicker

A toolbar button with a menu of columns to switch on and off. The component only shows and reports the choice; the column choice behind it belongs to the table, stays in the address bar and is handed over to be stored.

```js
import { ColumnPicker, useColumnPicker } from '@cape-ui/cape-ui/vue';
```

## Examples

```example column-picker/Orders
Columns of a table
The parts: the button with a count of changes (`changed`), the list of columns with a tick each, a `locked` column that cannot be hidden, and the reset row (`reset`). `remember` receives each choice as its deviations from the defaults, ready to be stored.
```

```example column-picker/Roster
On its own
Without a table the picker works on any list of keys: `visible` in, `update` out. `changed` shows the count on the button and the reset row.
```

## Notes

- Create the column choice before the table state: the table's `defaults.cols` and `initial.cols` come from it. Then hand the table over with `connect()`.
- The column key belongs in `defaults` and in `clientOnly`, so it is in the address but not in the request.
- Pass `span` of the column choice as `col-count` of the [DataTable](./data-table).

## Columns of a table

Which columns a table shows is the reader's choice. The column choice holds it,
`ColumnPicker` is the control in the toolbar, and the table state carries the visible keys in
the URL.

<DocGuide topic="lists" />

### The registry


A table describes its columns once:

```js
const COLUMNS = [
    { key: 'number', label: 'Number', default: true, locked: true },
    { key: 'customer', label: 'Customer', default: true },
    { key: 'total', label: 'Total', default: true },
    { key: 'due_at', label: 'Due', default: false },
    { key: 'actions', label: 'Actions', default: true, locked: true },
];
```

| Key | Purpose |
| --- | --- |
| `key` | Identifies the column in the state and the URL. |
| `label` | Shown in the picker. |
| `default` | Whether a fresh table shows the column. |
| `locked` | A locked column is always shown and cannot be switched off. |
| `span` | How many `<th>` the column renders, `1` when left out. Summed into `span` for `colCount`. |

### The column choice

One per table, made from the registry. It is created before the [table state](/components/data-table?tab=code#table-state),
because the table's defaults and first state come from it, and connected afterwards.

| Setting | Default | Purpose |
| --- | --- | --- |
| `remembered` | `''` | The person's stored choice, as deviations from the defaults. |
| `remember(deviations)` | `null` | Called with the new choice whenever it changes; store it here. |
| `stateKey` | `'cols'` | The state key holding the visible keys. Add it to `defaults` and `clientOnly`. |
| `shared` | the URL's `cols` parameter | A choice that arrived by link, as a comma-separated list of keys. It wins over `remembered`; pass `null` for none. |
| `url` | `true` | The table's `url` setting. With a name, the choice by link is that table's `cols` parameter (`orders.cols`). |

| Returns | Meaning |
| --- | --- |
| `columns` | The registry, as passed in. |
| `defaultValue` | The default keys, comma-separated: the value for `defaults.cols`. |
| `startValue` | The keys this person opens with, comma-separated: the value for `initial.cols`. A `cols` in the URL wins over the remembered choice. |
| `keys` | The visible keys, in registry order. |
| `visible` | The registry entries behind them, for the header and the rows. |
| `span` | The summed `span` of the visible columns, for `colCount`. |
| `changed` | Whether the choice differs from the defaults. |
| `connect(table)` | Hands over the table state. Call it once. |
| `set(keys)` | Writes the choice into the state and the URL, and hands it to `remember`. |
| `reset()` | Back to the default columns. |

### Storing the choice


The datagrid has no preference endpoint of its own, see the
[datagrid contract](/contracts/datagrid#preferences). `remember` receives the choice and the
application stores it wherever it keeps settings.

On the next visit the application passes the stored value back in as `remembered`.

#### The stored format

The choice is stored as its deviations from the defaults, not as the full list: `key` for a
column switched on, `-key` for one switched off, comma-separated. `due_at,-total` means "the
defaults, plus `due_at`, without `total`". A column added to the registry later therefore
follows its own default instead of staying hidden for everyone who stored a choice before.

The functions behind this are exported for use outside a picker:

| Function | Returns |
| --- | --- |
| `defaultColumnKeys(columns)` | The keys shown by default, in registry order. |
| `resolveColumnKeys(columns, wanted)` | The keys asked for in a comma-separated list, in registry order, locked columns always included. An empty list gives the defaults. |
| `visibleColumnKeys(columns, deviations)` | The keys a stored choice shows. |
| `columnDeviationsFromDefaults(columns, visible)` | A list of visible keys written as deviations. |
| `sameColumns(a, b)` | Whether two key lists are equal, order included. |

### Other preferences


Other choices a table lets a person keep, such as the view mode or a card size, work the
same way: a [client-only](/components/data-table?tab=code#client-only-state) state key for the URL, and
the application's own storage for the next visit, passed back in through `initial`.

## API

```api
datagrid/ColumnPicker
```
