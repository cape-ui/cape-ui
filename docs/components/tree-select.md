---
title: TreeSelect
group: Selects
description: One place in a hierarchy, found by searching its path.
---

# TreeSelect

One entry of a hierarchy such as a category tree, shown with its whole path and found by typing any words of that path. Pick it over [Combobox](./combobox) when the same name can sit under several parents and only the path tells them apart.

```js
import { TreeSelect } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks TreeSelect
variants: select.variants
sizes: field.sizes
states: clearable, disabled
class: w-52
model: "Garden » Tools"
empty: null
props: {"options": [{"id": "Garden", "name": "Garden", "path": "Garden", "depth": 0, "selectable": false}, {"id": "Garden » Tools", "name": "Tools", "path": "Garden » Tools", "depth": 1, "selectable": true}, {"id": "Garden » Plants", "name": "Plants", "path": "Garden » Plants", "depth": 1, "selectable": true}], "placeholder": "Category", "searchPlaceholder": "Search…", "emptyLabel": "Nothing matches", "clearLabel": "No category"}
variant-note: `field` is the default. A filter stays quiet while empty and takes the primary colour once a value is set, so the filters in use stand out.
size-note: `size` is `sm`, `md` (the default) or `lg`, the heights of every field.
state-note: `clearable` adds a way to empty it, `disabled` locks it.
```

```example tree-select/Category
Category of a product
The tree is a flat list in tree order: `{ id, name, path, depth, selectable }`. Entries with `selectable: false` are headings. Search for "care" to see why the path matters.
```

```example tree-select/FromServer
Tree from the server
With `options-url` the list is fetched on the first open, through the HTTP client the application provides; here a simulated one. `selected-path` shows the current value before anything was loaded.
```

```example tree-select/MoveDocument
Own trigger
The `trigger` slot replaces the field, for a row that writes the path out itself. It receives `open`, the `path`, its `segments` and the `picked` entry.
```

## API

```api
selects/TreeSelect
```

## Notes

- The endpoint behind `options-url` answers `{ "data": [ … ] }` with the same flat list as `options`.
- `path` joins the names with the `separator` (default `»`) and is what the search matches against, so every word typed may come from a different level.
- The list shows at most `result-limit` entries (200). A longer one says so in its footer, "Showing 200 of 340. Search to narrow.", and the search reaches every entry.
- Wording you leave out falls back to English through the translator: `placeholder`, `search-placeholder`, `empty-label`, `loading-label`, `error-label`, `retry-label` and `clear-label`.
