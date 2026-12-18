---
title: MultiCombobox
group: Selects
description: Several values from a list you search by typing.
---

# MultiCombobox

Several values from a searchable list, ticked with checkboxes while the list stays open. Pick it over [MultiSelect](./multi-select) when the list is long enough to search or comes from the server, and over [Combobox](./combobox) when more than one answer is allowed.

```js
import { MultiCombobox } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks MultiCombobox
variants: select.variants
sizes: field.sizes
class: w-44
model: ["walnut", "ash"]
empty: []
props: {"options": {"oak": "Oak", "walnut": "Walnut", "ash": "Ash", "beech": "Beech"}, "placeholder": "Wood", "allLabel": "Any wood", "searchPlaceholder": "Search…"}
variant-note: `field` is the default. A filter stays quiet while empty and takes the primary colour once a value is set, so the filters in use stand out.
size-note: `size` is `sm`, `md` (the default) or `lg`, the heights of every field.
```

```example multi-combobox/TicketTags
Tags on a ticket
The value is an array. The trigger names the first picks and trails off; here the full selection is written out below as chips.
```

```example multi-combobox/RemoteReviewers
People from the server
`fetchOptions` works as in the Combobox. A pick keeps its label after the fetched list is gone.
```

```example multi-combobox/BrandFilter
Filter above a list
`variant="filter"` tints the trigger while something is picked; `all-label` names the cross and the row that let go of everything.
```

## API

```api
selects/MultiCombobox
```

## Notes

- Picks keep the order they were made in; the trigger names them in the order the options are offered.
- Arrow keys move, Enter ticks, Escape closes.
