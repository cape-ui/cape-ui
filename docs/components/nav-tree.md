---
title: NavTree
group: Layout
order: 2
description: The grouped list of links in a sidebar, with the current page marked.
---

# NavTree

The grouped list of links in a sidebar. It marks the item whose `href` equals `current`; which page is current is for the application to say.

```js
import { NavTree } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks NavTree
sizes: navTree.sizes
props: {"groups": [{"label": "Kitchen", "items": [{"label": "Recipes", "href": "#/recipes"}, {"label": "Suppliers", "href": "#/suppliers"}, {"label": "Stock", "href": "#/stock"}]}, {"label": "Front of house", "items": [{"label": "Reservations", "href": "#/reservations"}]}], "current": "#/suppliers"}
size-note: `size` is `sm` for a long list, such as the sidebar of these docs, `md` by default, or `lg` for a short one with room to spare. The height of an entry, the text and the space between groups grow together.
```

```example nav-tree/Plain
Groups of links
`groups` is the tree: each group has a `label` and its `items`, each item a `label`, an `href` and an optional `badge`. `current` holds the `href` of the page that is open; `collapsible` lets the groups fold.
```

```example nav-tree/Folding
Groups that fold
With `collapsible` the headings become buttons. The group that holds the current item starts open, and opens again whenever `current` moves into it.
```

```example nav-tree/Badges
Counts and marks
An item's `badge` is a short text at its end: a count that changes as work gets done, or a word such as "New". Leave it out and nothing is shown.
```

```example nav-tree/Navigate
Loading the page yourself
Every item is a real link. `navigate` hands over the item and the click event; an application with its own router prevents the default and takes it from there.
```

## API

```api
layout/NavTree
```

## Notes

`navigate` is emitted with `(item, event)` before the browser follows the link. Without a handler the links work as plain links.

Items are matched by `href`, so `current` has to be written the same way as the `href` of the item: with or without a trailing slash, with or without the origin. A `badge` is a string; turn a number into one.
