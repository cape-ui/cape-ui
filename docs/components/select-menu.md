---
title: SelectMenu
group: Selects
order: 2
description: One of a short list, picked from a styled menu.
---

# SelectMenu

One value from a short list, picked from the library's own menu instead of the browser's. It is the [Combobox](./combobox) without its search box: take it when the list is short enough that nobody would type to search it.

```js
import { SelectMenu } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks SelectMenu
variants: select.variants
sizes: field.sizes
states: disabled
class: w-44
model: "walnut"
empty: ""
props: {"options": {"oak": "Oak", "walnut": "Walnut", "ash": "Ash", "beech": "Beech"}, "placeholder": "Wood", "allLabel": "Any wood"}
variant-note: `field` is the default. A filter stays quiet while empty and takes the primary colour once a value is set, so the filters in use stand out.
size-note: `size` is `sm`, `md` (the default) or `lg`, the heights of every field.
state-note: `disabled` locks it.
```

```example select-menu/Priority
Priority of a ticket
A field that must hold a value turns off both ways of clearing it by setting `clearable` and `clear-option` to `false`.
```

```example select-menu/Status
Rows with a marker
The `option` slot draws each row, and the chosen one on the trigger as well. It receives the whole entry as `option`, with everything the list gave it.
```

```example select-menu/Filter
Filter above a list
`variant="filter"` tints the trigger while a value is set. `all-label` names the row and the cross that return to `empty-value`.
```

## API

SelectMenu is the [Combobox](./combobox) without its search box and takes the same options, slots and keyboard.

```api
selects/SelectMenu
selects/Combobox
```

## Notes

- "Nothing chosen" is `empty-value`, which is `0` by default. With string values set `empty-value=""`. A field without a value starts empty either way.
- Arrow keys move, typing a few letters jumps to the entry they start, Enter picks, Escape closes.
