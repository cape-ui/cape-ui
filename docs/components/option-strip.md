---
title: OptionStrip
group: Selects
description: A few options side by side, all visible at once.
---

# OptionStrip

A handful of options laid out in a row, so every answer is visible without opening anything. Pick it over the selects for two to five short options: `segmented` for one answer out of a few, `pills` with `multiple` for quick filters that switch on and off on their own.

```js
import { OptionStrip } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks OptionStrip
variants: optionStrip.variants
sizes: optionStrip.sizes
states: disabled
options: {"pills, marker off": {"variant": "pills", "marker": false}}
shape: off
model: "week"
props: {"options": [{"value": "day", "label": "Day"}, {"value": "week", "label": "Week"}, {"value": "month", "label": "Month"}], "ariaLabel": "Range"}
variant-note: `segmented` is the default. A strip with `multiple` is `pills` unless it says otherwise.
size-note: `size` is `md` (the default) or `sm`.
state-note: `disabled` locks the strip.
option-note: `multiple` allows several and takes an array as its value. On `pills`, `marker` switched off drops the dot on the chosen option.
```

```example option-strip/BillingPeriod
One answer out of a few
A strip puts its options in one frame; the surface slides to the answer taken.
```

```example option-strip/QuickFilters
Quick filters above a list
`multiple` makes every option a pill and a switch of its own, and the value an array. There is no "All" pill: none taken already means all. `count` shows a number as a badge beside the label.
```

```example option-strip/ShoeSize
An optional answer
With `clearable` a second click on the taken option lets go of it; `variant="pills"` shows each size as a pill of its own. A single option can be `disabled` while the rest stay open.
```

```example option-strip/ViewMode
Icons only
An option's `icon` is the name of an icon, such as `cape:solid:mode-list` or one of your own set, or a component; `hideLabel` keeps the label as tooltip and accessible name.
```

```example option-strip/NarrowPanel
A strip in a narrow panel
`collapsible` lets the strip span its container. Once the labels no longer fit, options with an icon show only the icon and their count, and the label moves into the tooltip; the labels return when there is room again. Drag the panel's corner to try it.
```

## API

```api
selects/OptionStrip
```

## Notes

A strip for one answer is one stop of the Tab key, on the option taken. The arrow keys move to the neighbouring option and take it, Home and End jump to the first and last; a closed option is skipped. With `multiple`, every option is a switch of its own and keeps its own stop.

- Give the strip an `aria-label`; it has no visible label of its own.
- Values are compared with `===`, so what is chosen must be the very values the options carry.
