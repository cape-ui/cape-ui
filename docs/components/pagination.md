---
title: Pagination
group: Data
order: 2
description: Page numbers, a range line and a page size for a list that comes in pages.
---

# Pagination

The bar below a list that comes in pages: the range shown, the page size, a row of page numbers that keeps its width, and a jump to any page. [DataTable](./data-table) renders one by itself; use it directly below a list of your own.

```js
import { Pagination } from '@cape-ui/cape-ui/vue';
```

## Examples

```example pagination/AuditLog
Paging through a list
The parts: the range, the page size select (`per-page-options`), the page numbers (`page-count`), the arrows and the jump to a page. The bar reads everything from `meta` and emits `page-change` and `per-page-change`.
```

```example pagination/Compact
Compact
`compact` draws smaller buttons with less space between them, for a bar that has little room.
```

```example pagination/Waiting
While a page is on its way
With `loading` the button that asked for the page shows it is pending until the answer is in. `page-count` sets how many numbers are on show.
```

## Notes

- `meta` is the object a rows endpoint answers with: `{ paginated, total, page, perPage, lastPage, from, to }`, see the [datagrid contract](/contracts/datagrid#rows). With `paginated: false` the bar renders nothing.
- Turning a page leaves the reader where they are. Hand `scroll` the element the pages belong to, and its top edge comes back on screen when it has scrolled out above; `scroll="page"` goes to the top of the window, for a list that fills its page. `DataTable` hands over its own frame.

## Guide

`DataTable` renders the pagination bar below the rows whenever `meta.paginated` is truthy,
and again in the floating footer when `floatingFooter` is on. The component behind it is
exported for a view that needs it elsewhere.

### Layout


Three groups, always in the same place:

- **Left:** "31 – 60 of 240" from `meta`, and the per-page select.
- **Centre:** first, previous, the page numbers, next, last.
- **Right:** a "Page" select that lists every page, the way to jump far.

The bar goes by its own width, not by that of the window, so it also fits beside a sidebar or in
a small card. With less room the page numbers take a row of their own below the other two groups.

### The sliding window


The page numbers are a window of fixed size, seven by default and five where the bar is narrow,
that slides over the range rather than growing. At the ends it shifts inward instead of
shrinking, so the row never changes width while paging.

### Page sizes


The options the select offers should be the sizes the server accepts. Pass the same list as
`perPageOptions` to `DataTable` or `Pagination`, and use one of them as the `perPage` default
of the table.

### Lists that do not paginate


A list that answers in one go returns `meta.paginated: false`, and the bar is not rendered,
nor is a floating footer. The fields of `meta` are part of the
[datagrid contract](/contracts/datagrid#rows).

## API

```api
datagrid/Pagination
```
