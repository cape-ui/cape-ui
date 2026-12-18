---
title: Table
group: Display
order: 5
description: A thin frame around a native table.
---

# Table

A thin frame around a native `<table>`: full width, even cell padding and a small uppercase header. You write `thead`, `tbody`, `tr`, `th` and `td` yourself, and any utility class on a cell wins over the defaults.

```js
import { Table } from '@cape-ui/cape-ui/vue';
```

## Examples

```example table/Invoices
A plain table
`Table` wraps ordinary `thead`, `tbody`, `th` and `td`. `dividers` draws a line between the rows; figures are right-aligned with `text-right tabular-nums` on the cells.
```

```example table/Options
Options
`dividers` draws lines between rows, `keep-line-breaks` keeps the line breaks of a cell's text, `sticky-header` holds the header while the rows scroll.
```

```example table/Sorting
Sorting by a column
The header cells are ordinary `th` elements, so a button inside one is all a sortable column needs.
```

```example table/StickyHeader
A long table that scrolls
With `sticky-header` the header stays at the top of the nearest scrolling container.
```

```example table/LineBreaks
Cells with several lines
`keep-line-breaks` keeps the line breaks of the text, such as an address, and aligns the cells to the top.
```

## API

```api
display/Table
```

## Notes

Cells do not wrap or truncate: a table wider than its place scrolls sideways. With `sticky-header` the container that scrolls the rows does that, so give it `overflow-auto`. The sticky header paints the card surface (`bg-white`, dark `bg-cape-neutral-900`) behind itself, so put such a table on that surface. For search, filters, sorting and pagination against a server, use the [Datagrid](/components/data-table?tab=code).
