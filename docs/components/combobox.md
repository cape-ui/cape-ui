---
title: Combobox
group: Selects
order: 1
description: The standard way to pick one value from a list.
---

# Combobox

The standard way to pick one value from a list: the library's own menu, which filters as you type and is fed from the page or from the server. For a list too short to search take [SelectMenu](./select-menu), the same control without the search box, and take [MultiCombobox](./multi-combobox) when several values may be chosen or [TreeSelect](./tree-select) when the value is a place in a deep hierarchy.

```js
import { Combobox } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks Combobox
variants: select.variants
sizes: field.sizes
states: disabled
class: w-44
model: "walnut"
empty: ""
props: {"options": {"oak": "Oak", "walnut": "Walnut", "ash": "Ash", "beech": "Beech"}, "placeholder": "Wood", "allLabel": "Any wood", "searchPlaceholder": "Search…"}
variant-note: `field` is the default. A filter stays quiet while empty and takes the primary colour once a value is set, so the filters in use stand out.
size-note: `size` is `sm`, `md` (the default) or `lg`, the heights of every field.
state-note: `disabled` locks it.
```

```example combobox/Country
Country in a checkout form
Options are a `{ value: label }` map or a `{ value, label }` list. Typing narrows the list and ranks names that start with the query first.
```

```example combobox/RemoteCustomers
Options from the server
`fetchOptions` is called with the typed text and returns the matches; answers that arrive out of order are dropped. With an empty search box the list shows `options`, here the customers used last.
```

```example combobox/CostCentre
Searching by code
`search-values` matches the value as well as the label, and the `option` slot shows both. The slot receives `keyValue`, `label` and the whole entry as `option`, in the list and for the chosen entry on the closed field alike.
```

```example combobox/StorageLocation
Headings in the list
An entry with `disabled` is a heading that cannot be picked. `depth` says what sits under what, so with `keep-ancestors` a match keeps its heading, and the list indents each entry by it.
```

## API

```api
selects/Combobox
```

## Notes

- "Nothing chosen" is `empty-value`, which is `0` by default. With string values set `empty-value` to an empty string. A field without a value starts empty either way. When an option of your own has the value `0`, set `empty-value` to `null`, so that `0` counts as chosen.
- `fetchOptions` is not called for an empty query. A value that is set before anything was fetched has no label yet; pass it as `selected-label`.
- Arrow keys move, Enter picks, Escape closes.
