---
title: GlobalSearch
group: Data
description: An application-wide search with grouped hits, opened by a button or a shortcut.
---

# GlobalSearch

A search over the whole application: a trigger with a <kbd>⌘K</kbd> / <kbd>Ctrl K</kbd> shortcut and a modal with grouped hits, tabs per group, recent hits and tips. What can be found is decided by the server; the component sends the term to one address and renders what comes back.

```js
import { GlobalSearch, SearchTrigger } from '@cape-ui/cape-ui/vue';
```

## Examples

```example global-search/Search
Search across three sources
The parts: the `SearchTrigger` button with its shortcut hint, the search window with the field, the tabs per source, the grouped hits, the *Recent* list and the tips behind the info button. `search-url` is asked for hits; `recent-url` stores recent ones on the server instead of in the browser.
```

```example global-search/Trigger
The trigger for another purpose
`SearchTrigger` is the button `GlobalSearch` renders, for a layout that wants the same look elsewhere. It only emits `open`; the shortcut text is a hint, the key itself is yours to bind.
```

## Notes

- The search request goes through the request client the application provided and opening a hit through its navigator, both set once in the [setup](/installation#setup). The example brings its own.
- Place one `GlobalSearch` per page: each instance listens for the shortcut. This documentation has one of its own in the header, so on this page the shortcut opens both; use the button.
- The trigger takes the width of its container.

## Guide

`GlobalSearch` is an application-wide search: a trigger button with a <kbd>⌘K</kbd> /
<kbd>Ctrl K</kbd> shortcut and a modal with grouped hits, tabs per group, arrow-key
navigation, recent hits and search tips.

What can be found is decided by the server. The component sends the typed term to one address
and renders the groups of hits that come back. The request and the answer are described in
the [search contract](/contracts/search); the optional Laravel package [`cape-ui/laravel-php`](https://github.com/cape-ui/laravel-php)
implements it.


```vue flavour=vue
<script setup>
import { GlobalSearch } from '@cape-ui/cape-ui/vue';
</script>

<template>
    <header class="flex items-center gap-4">
        <div class="w-64">
            <GlobalSearch search-url="/api/search" />
        </div>
    </header>
</template>
```

```html flavour=html
<header style="display: flex; align-items: center; gap: 16px">
    <div style="width: 256px">
        <cape-global-search search-url="/api/search"></cape-global-search>
    </div>
</header>
```

The component renders the trigger where it is placed; the modal opens above the page. The
trigger takes the width of its container.

### `GlobalSearch`


The component has no events and no slots. It uses three hooks of the
[setup](/installation#setup):

| Hook | Used for |
| --- | --- |
| `http` | The search request, and the request that stores a recent hit. |
| `navigate` | Opening a hit. With a router, pass its `push`; without one the page is loaded. |
| `t` | The wording of trigger and modal, see [Wording](#wording). |

### Behaviour


- The modal opens from the trigger or with <kbd>⌘K</kbd> / <kbd>Ctrl K</kbd>; the same
  shortcut closes it.
- On opening, the component asks once with an empty term. The answer carries the search tips
  and, with `recentUrl`, the person's recent hits.
- Typing asks again after a pause of 150 ms. A request that is overtaken by the next one is
  aborted.
- Hits are shown in groups, in the order the server sent them. As soon as more than one group
  answers, tabs above the hits filter the list: *All* plus one per group, each with its
  count.
- A failed request shows a message with a retry button.

| Key | Effect |
| --- | --- |
| <kbd>↑</kbd> <kbd>↓</kbd> | Move through the hits |
| <kbd>←</kbd> <kbd>→</kbd> | Switch between the tabs |
| <kbd>Enter</kbd> | Open the active hit |
| <kbd>Esc</kbd> | Close |

### Hits


A hit has a `title` and a `url`, and optionally a `subtitle`, an `icon` name, a `kind` and
`data`; see the [contract](/contracts/search#searching). The built-in row shows the icon, the
title and the subtitle.

#### Icons

`icon` is a name looked up in the icon set. The definitions can come from three places: the
set the application [provided](/components/icon), the `icons` option, or the `icons` field of
the server's answer, which lets the server send the glyphs its hits use.

#### Your own rows

When a kind of result needs more than the built-in row, such as a photo, a status or a price,
the server gives the hit a `kind` and the `data` the row needs. Register a component for that
kind once, at the start of the application:

```js flavour=vue
import { registerSearchRows } from '@cape-ui/cape-ui/vue';
import OrderRow from './search/OrderRow.vue';

registerSearchRows({ order: OrderRow });
```

```html flavour=html
<!-- A row of your own needs a framework. In HTML every hit is drawn by the built-in row. -->
<cape-global-search search-url="/api/search"></cape-global-search>
```

The search keeps the keyboard, the active state, the recent list and the navigation; the row
only draws. It receives three options and emits one event:

| Name | Purpose |
| --- | --- |
| `hit` | The whole hit; your fields are in `hit.data`. |
| `query` | The typed term, empty while the row sits in the recent list. |
| `active` | Whether the keyboard or the pointer is on this row. |
| `visit` | The event that opens the hit. |

```vue flavour=vue
<script setup>
defineProps({
    hit: { type: Object, required: true },
    query: { type: String, default: '' },
    active: { type: Boolean, default: false },
});

const emit = defineEmits(['visit']);
</script>

<template>
    <div
        class="flex items-center gap-3 rounded-lg px-2 py-2"
        :class="active ? 'bg-cape-neutral-100 dark:bg-white/10' : ''"
    >
        <a :href="hit.url" class="font-medium" @click.prevent="emit('visit')">{{ hit.data.number }}</a>
        <span class="text-sm text-cape-neutral-500 dark:text-cape-neutral-400">{{ hit.data.customer }}</span>
        <span class="ms-auto tabular-nums">{{ hit.data.total }}</span>
    </div>
</template>
```

Three things to keep in mind:

- The search wraps every row in its own `<li>`; the row's root element must not be one.
- Emit `visit` instead of navigating yourself, or the hit never reaches the recent list.
- The row's root element receives `role="option"` and `aria-selected` from the search, so it
  needs a single root.

A kind without a registered row falls back to the built-in one.

### Recent hits


Without `recentUrl` the component keeps the last opened hits in the browser's `localStorage`
under `recentKey`, and shows them while the field is empty. The server has nothing to do.

With `recentUrl` the list lives on the server, the same on every device: the answer to an
empty term carries it as `recent`, and the component posts every opened hit to `recentUrl`.
See [Recent hits](/contracts/search#recent-hits) in the contract.

### Search tips


When the answer to an empty term carries `tips`, an info button beside the field opens them:
example queries with a description each. Picking one types its example into the field.

### The trigger


`SearchTrigger` is the button `GlobalSearch` renders, exported for a layout that needs the
same look for another purpose.


It emits `open` on click. Below the `sm` breakpoint it shows only the icon.

The button carries the class `cape-search-trigger`, so the application can style it to match
its chrome:

```css
.app-topbar .cape-search-trigger {
    border-radius: 9999px;
}
```

### Wording


These are the English source strings the search passes through the translator:

```
Search · Close · Search modules and records · All · Recent · Search tips · Retry
The search failed. · No results for ":query". · Type to search modules and records.
No :group for ":query". · Show all :count results
to navigate · to filter · to open · to close
```

## API

```api
search/GlobalSearch
search/SearchTrigger
```
