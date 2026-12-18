---
title: MultiSelect
group: Selects
description: Several values from one short list of checkboxes.
---

# MultiSelect

Several values from one short list of checkboxes, without a search box. Pick it when every option fits on screen at once; for a list worth searching or one that comes from the server take [MultiCombobox](./multi-combobox), and for a handful of switches that should stay visible take [OptionStrip](./option-strip).

```js
import { MultiSelect } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks MultiSelect
variants: select.variants
sizes: field.sizes
class: w-44
model: ["walnut", "ash"]
empty: []
props: {"options": {"oak": "Oak", "walnut": "Walnut", "ash": "Ash", "beech": "Beech"}, "placeholder": "Wood", "allLabel": "Any wood"}
variant-note: `filter` is the default here. A filter stays quiet while empty and takes the primary colour once a value is set, so the filters in use stand out.
size-note: `size` is `sm`, `md` (the default) or `lg`, the heights of every field.
```

```example multi-select/Channels
Notification channels
The value is an array, kept in the order the options are offered. `placeholder` names what is filtered and comes from you; `all-label` and `empty-label` fall back to English through the translator.
```

```example multi-select/OrderFilter
Filter above a list
`filter` is the default variant: the trigger is tinted while something is picked and carries a cross that lets go of everything.
```

```example multi-select/OpeningDays
Rows with more than a name
The `option` slot draws a row. It receives the whole entry as `option`, with everything the list gave it.
```

## API

```api
selects/MultiSelect
```
