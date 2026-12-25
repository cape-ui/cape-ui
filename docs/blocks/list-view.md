---
description: A list screen with search, filters and a data table to copy into a project.
---

# List View

A list that carries its own weight: scopes, search, filters, sort, a column picker, saved
views, cards on small screens, an empty state and a skeleton.

```text
node_modules/@cape-ui/cape-ui/src/blocks/vue/list-view/
├── ListView.vue     the view
├── RecordRow.vue    one table row; its root is a <tr>
└── columns.js       the column registry and the sort options derived from it
```

What the server answers is the [datagrid contract](/contracts/datagrid).

## What to replace

| Placeholder | Becomes |
| --- | --- |
| `columns.js` | the columns of your records; `default: true` shows a column on a fresh table, `locked` keeps it on |
| `RecordRow.vue` | how one record is drawn per column |
| the `#cards` slot | how one record is drawn as a card |
| `status`, `created_from`, `created_until` in `DEFAULTS` | your filters: one key per parameter, listed in `FILTER_KEYS` |
| the wording | your own, through the translator |

## Props

| Prop | Default | Purpose |
| --- | --- | --- |
| `title` | required | The page title. |
| `dataUrl` | required | Where rows are fetched. |
| `viewStoreUrl`, `viewUrl` | `''` | Saved views; `viewUrl` contains `__REF__`. Leave both out for a list without them. |
| `views`, `sharedView` | `[]`, `null` | The person's views and a view opened by somebody else's link. |
| `scopes` | `[]` | Tabs above the table, `{ key, label, count? }`. A scope is a filter with a different shape. |
| `statuses` | `[]` | Options of the standard filter in the toolbar. |
| `rememberedColumns` | `''` | The person's stored column choice. |
| `storageKey` | `'records'` | Names what the browser remembers: the open filter panel, the chosen mode. |

It emits `remember` with `{ key, value }` when the person chooses columns or a view mode.
Storing that per person is the application's call.

Slot `#actions` sits beside the title, for the list's main action.

## What the structure decides

- **`DEFAULTS` is the whole contract.** Every key of the state with its starting value. A
  key added to the state later disappears from the request and the address.
- **`clientOnly`** keeps columns, view mode and the saved-view reference in the address
  without sending them to the server.
- **The toolbar has one order**: search, standard filters, then on the right saved views,
  sort, columns, filter toggle, view mode. Every list in an application keeps it, so the
  controls sit where the reader expects them.
- **Standard filters sit in the toolbar, the rest in the panel.** The panel docks on the
  right while there is room and floats otherwise.
- **With no room the toolbar becomes one row of icons.** Search collapses to its icon and
  opens as a row of its own, the standard filters move into the panel, the view mode
  follows the screen.
- **The width comes from `useFilterPanelDock()`**, which wraps `useViewWidth()`. Every view
  takes the same maximum, so switching between two lists does not move the content.
- **The address follows a saved view.** After saving or removing one the block syncs the
  address, so the link in the address bar names the view.
