---
title: ViewProfileMenu
group: Data
description: Saved views of a list, to name, reopen and set as default.
---

# ViewProfileMenu

The toolbar control for saved views: a reader narrows a list, gives the result a name and opens it again with one click. The saved views behind it are written to the server; the menu only shows them. The examples keep their views in memory, so they are gone after a reload.

```js
import { ViewProfileMenu, useViewProfiles } from '@cape-ui/cape-ui/vue';
```

## Examples

```example view-profile-menu/SavedViews
Saved views of a list
The parts: the menu button, the list of stored views, the save and delete entries, and the pill of the open view with its cross. The pill carries an asterisk once the list no longer matches the view. Open the stored view, or filter and sort, then save that under a name.
```

```example view-profile-menu/ReportPresets
Presets for something that is not a table
Saved views work on any state with named keys. `labels` replaces single pieces of the wording.
```

## Notes

- The reference of the open view is a state key of its own, `view` by default. In the table state it belongs in `defaults` and in `clientOnly`.
- After `save()` or `remove()` call the table's `syncUrl()`, so the address names the view that is open.
- The views a page starts with are not fetched: hand them over as `initial`. The three write requests are described in the [datagrid contract](/contracts/datagrid#saved-views).

## Saved views

A view is the state a reader arrived at (filters, sort, columns, page size) with a name.
Saved views let a person keep it, open it with one click, and make it the default for the
next visit. `ViewProfileMenu` is the control in the toolbar.

<DocGuide topic="lists" />

### What the server provides


Three requests store, change and remove a view; each answers with the person's complete list.
They are described in the [datagrid contract](/contracts/datagrid#saved-views); the optional
Laravel package [`cape-ui/laravel-php`](https://github.com/cape-ui/laravel-php) implements them.

The views a page starts with are not fetched. The application hands them over:

| Value | Shape | Purpose |
| --- | --- | --- |
| `initial` | `[{ ref, name, is_default, payload }]` | The person's own views. |
| `shared` | `{ ref, name, payload, owned: false }` or `null` | A view named in the URL that belongs to somebody else. |
| `storeUrl` | string | Where a new view is posted. |
| `profileUrl` | string containing `__REF__` | The address of one view; the reference is put in there. |

### State


The reference of the open view is a state key of the table, `view` by default. Add it to
`defaults` and to `clientOnly`, so it is in the URL and never sent with the data request:

```js
const DEFAULTS = { q: '', status: '', sort: 'created_at', dir: 'desc', page: 1, perPage: 30, view: '' };

const settings = { defaults: DEFAULTS, clientOnly: ['view'] };
```

A link that carries `?view=…` therefore names the view. Whether a reference in the URL is the
person's own or somebody else's is for the application to resolve before it passes `shared`.

### The saved views

They are made from the table state, the keys a view describes and the addresses to write to.

| Setting | Default | Purpose |
| --- | --- | --- |
| `state` | required | The table's state. |
| `defaults` | required | The table's `defaults`. |
| `keys` | required | Which state keys a view describes. |
| `storeUrl` | required | Where a new view is posted. |
| `profileUrl` | required | The address of one view, with the literal `__REF__` where its reference goes. |
| `stateKey` | `'view'` | The state key that holds the active reference. |
| `initial` | `[]` | The person's views. |
| `shared` | `null` | A view opened by link that belongs to somebody else; only used when its `owned` is `false`. |
| `plain` | `{}` | Per key, what counts as unchanged for `dirty` where it differs from `defaults`: a remembered column set, for instance. |
| `apply(payload, options)` | required | Called after a view was opened or reset; reload the table here. `options` carries `push: false` when the default view opened on arrival, so pass it on to `reload`. Otherwise the default view adds a history entry and the back button lands on the same page again. |
| `onError(message)` | `null` | Called when a write is refused, with the first validation message, the response's message, or an empty string. |
| `http` | the provided client | A request client with `send(url, method, body)`. |

| Returns | Meaning |
| --- | --- |
| `profiles` | The person's own views. |
| `active` | The open view with an `owned` flag, or `null`. |
| `changed` | The state no longer matches the open view. |
| `dirty` | Some key differs from its plain value, so there is a view worth saving. |
| `busy` | A write is in flight. |
| `save(name)` | Posts the current state as a new view and makes it the active one. |
| `replace()` | Overwrites the active view with the current state. Own views only. |
| `rename(name)` | Renames the active view. Own views only. |
| `setDefault(on)` | Marks or unmarks the active view as the person's default. Own views only. |
| `remove()` | Deletes the active view and clears the reference. Resolves to `true` when it was removed. |
| `open(profile, options?)` | Resets the view's keys, writes the view's payload into the state, sets the reference and calls `apply`. |
| `reset()` | Puts every key in `keys` back to its default, clears the reference and calls `apply`. |
| `openDefault()` | Opens the person's default view when no view is set. Returns it, or `null`. |
| `payload()` | The current state as a view would store it: only the keys in `keys` that differ from their default. |
| `write(next)` | Resets the keys and writes a payload into the state without a request and without calling `apply`. |

To open the default view on arrival, call `openDefault()` before the first fetch, and fetch only
when it returns `null`.

### The menu

With no active view it renders an icon button. With one it renders a tinted pill with the
view's name, an asterisk while `changed`, and a button that resets.


A view opened from somebody else's link appears under "Shared with you" and can only be saved
as a new view of one's own.

Every label goes through the translator of the [setup](/installation#translations).
`labels` replaces single ones: `menu`, `save`, `saveAsNew`, `update`, `rename`,
`remove`, `reset`, `shared`, `yours`, `changed`, `placeholder`, `empty`, `setDefault`,
`unsetDefault`, `defaultTitle`.

## API

```api
datagrid/ViewProfileMenu
```
