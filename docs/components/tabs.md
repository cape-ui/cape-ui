---
title: Tabs
group: Display
order: 4
description: A strip that switches between views of the same place.
---

# Tabs

A strip that switches between views of the same place. `Tabs` only draws the strip and reports the chosen key as its value; what is shown beneath is yours to render.

```js
import { Tabs } from '@cape-ui/cape-ui/vue';
```

## Examples

```example tabs/OrderTabs
Tabs with counts
`items` lists the tabs, each with `key`, `label` and an optional `count`; the value is the chosen key. The list underneath is filtered by it.
```

```looks Tabs
shape-props: {"variant": "pill"}
variants: tabs.variants
sizes: tabs.sizes
options: {"icon-only": {"iconOnly": true}, "pill, icon-only": {"variant": "pill", "iconOnly": true}}
wide: true
model: "berths"
props: {"items": [{"key": "berths", "label": "Berths", "icon": "cape:solid:mode-table"}, {"key": "arrivals", "label": "Arrivals", "icon": "cape:solid:calendar", "count": 5}, {"key": "watchlist", "label": "Watchlist", "icon": "cape:solid:star"}]}
variant-note: `variant` picks the look. `underline`, the default, marks the chosen tab with a line. `tinted` adds a light fill in the primary colour, with top corners that follow the control radius up to `0.75rem`; `faded` a fill that runs out towards the top. `pill` stands every tab on the line as a button with a ripple, as round as the [shape](../theming#shape) makes a control.
size-note: `size` is `sm` for dense views and side panels, `md` by default, or `lg` for a strip that divides a whole page. Label, spacing, icon and count grow together. It works with every variant.
option-note: What a tab shows is separate from its look: `icon-only` leaves the label of a tab with an `icon` to the tooltip in any variant, which turns the pills into round icon buttons, and a count then sits as a small badge on the icon.
```

```example tabs/DisabledAndEnd
A disabled tab and an action at the end
A tab that has nothing to show stays in place, `disabled`, so the strip does not jump. The `end` slot holds what belongs to the strip as a whole.
```

```example tabs/CountSlot
Custom count
The `count` slot fills the badge of a tab with your own markup; tabs without a `count` show no badge. It receives the whole entry as `item`, with everything the list gave it.
```

## API

```api
display/Tabs
```

## Notes

The strip is one stop of the Tab key, on the chosen tab. Arrow left and right move to the neighbouring tab and choose it, Home and End jump to the first and last; a disabled tab is skipped. Screen readers hear a tab list with the chosen tab marked.

An item is `{ key, label, icon?, count?, disabled?, mark? }`. `icon` and `mark.icon` name glyphs of the application's [icon set](./icon). With `icon-only`, tabs that have an icon show only the icon, with the label as accessible name and tooltip and a count as a badge on the icon; a tab without an icon keeps its label. `icon` takes a built-in name such as `cape:solid:calendar` as well.
