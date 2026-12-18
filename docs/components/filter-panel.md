---
title: FilterPanel
group: Data
description: A panel beside a list for the filters that do not fit its toolbar.
---

# FilterPanel

A panel for the filters that would make a toolbar too dense: date ranges, thresholds, flags. In a list it sits beside the rows while there is room and floats over them otherwise.

```js
import { FilterPanel, useFilterPanelDock } from '@cape-ui/cape-ui/vue';
```

## Examples

```example filter-panel/Shipments
Docked beside a list
The parts: the header with `title` and the close button (`close`), the scrolling body in the default slot, the `tabs` slot above it and the `footer` slot below. It is docked beside the list while there is room and floats over it otherwise.
```

```example filter-panel/Tabbed
Tabs and a footer
The `tabs` slot puts a strip above the scrolling body and the `footer` slot a row below it, here for filters that only count once applied.
```

## Notes

- The panel only draws the frame. Which filters it holds, and what resetting means, stay with the view: with the [table state](./data-table) that is `setFilter`, `resetFilters()` and `activeFilterCount`.

## In a list

The panel holds the filters that would make the toolbar too dense. A toggle in the toolbar
opens it; whether it is open is remembered per browser.

<DocGuide topic="lists" />

### Docked or floating

While there is room the panel docks on the right and the view widens by the panel's width,
so the table keeps its size instead of shrinking. With less room it floats over the table.
The place of the panel takes a storage key, under which the browser remembers whether it is
open, and these settings:

| Setting | Default | Purpose |
| --- | --- | --- |
| `baseWidth` | `1536` | The view's width without the panel. |
| `panelWidth` | `320` | The panel's width; the view widens by this plus a 16px gap. |
| `enabled` | `null` | While it is `false` the panel is not docked. For a tab without filters, for instance. |

| Returns | Meaning |
| --- | --- |
| `root`, `rootStyle` | Belong on the view's outermost element, in place of the plain [view width](/styling#the-root-element). |
| `filtersOpen` | Whether the panel is open. Persisted under the storage key in `localStorage`. |
| `panelRendered` | Turns `true` on first open and stays, so the panel keeps its state when hidden. |
| `docked` | Whether the panel sits beside the table. |
| `headerStyle` | A `maxWidth` for a page header, so it stays aligned with the table while the panel is docked. |
| `toggleFilters()` | Opens or closes the panel. |

## API

```api
datagrid/FilterPanel
```
