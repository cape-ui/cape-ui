---
title: SortButton and SortMenu
group: Data
description: Sorting from a column header, or from the toolbar where there is no header.
---

# SortButton and SortMenu

Two controls for one sort order. `SortButton` sits in a column header; `SortMenu` sits in the toolbar and is the way to sort cards and lists, which have no header. Both only report the field that was picked: the direction is the caller's to flip.

```js
import { SortButton, SortMenu } from '@cape-ui/cape-ui/vue';
```

## Examples

```example sort-controls/Standings
Sortable column headers
A `SortButton` per header names its `field` and `label` and receives the current `sort` and `dir`; it emits `sort`. `SortMenu` is the same choice as a menu for a toolbar.
```

```example sort-controls/Looks
Label, short label and direction
`label` is the full name, `short` a narrow stand-in that keeps the full name as tooltip. `dir` is `desc` or `asc` and shows on the field named by `sort`.
```

```example sort-controls/Cabins
Sorting cards from the toolbar
`SortMenu` lists the fields to sort by and shows the direction on the active one. Picking it again flips the direction.
```

## Notes

- Both emit `sort` with the field. In a server-driven list it goes to `setSort` of the [table state](./data-table), which flips the direction on a second pick and starts a new field descending.
- `SortButton` dims its arrow while its column is not the active sort.
- `SortMenu` is the only way to sort in cards and list mode, where there is no header. Picking an option closes it.

## API

```api
datagrid/SortButton
datagrid/SortMenu
```
