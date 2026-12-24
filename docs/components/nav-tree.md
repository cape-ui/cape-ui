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

```example nav-tree/Sidebar
The sidebar of an application
A group and an item take an `icon`, an item a `description` as a quiet second line. A group without a `label` has no heading and never folds. `badgeVariant` is a variant of the [Badge](./badge); `filled` marks a count that waits for someone.
```

```example nav-tree/Looks
Putting a look together
Six settings combine freely. `listStyle` is what stands before the entries, `highlight` the surface under the current one, `highlightColor` and `textColor` its colours, `groupSurface` the surface under each group, and `headings` says whether the headings or the entries stand out. Each can be set for the whole application in the theme, under `navTree`.
```

```example nav-tree/OwnColours
Colours of your own
`highlightColor` and `textColor` also take any CSS colour, or a name from `navTree.colors` in the theme. On a `solid` surface the text turns black or white, whichever reads on it.
```

```example nav-tree/Remember
Remembering the folded groups
`closed` lists the keys of the folded groups, and `update:closed` hands over the next list. Store it per person and pass it back in. An empty list opens every group, and a group added later starts open for everyone.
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

A group is named in `closed` by its `key`, or by its `label` while it has none. Give groups a `key` when their labels are translated, or the stored list no longer fits after a change of language.

With `closed`, a stored fold also holds for the group of the current item when the page loads. It opens once `current` moves into it.

The list style belongs to groups with a label; items of a group without one stand without marks. A list style and icons on the items together need room: in a narrow sidebar long labels are cut off earlier.

A row whose label or description is cut off grows to the right until it fits, on hover and on keyboard focus. It lies over the content beside the navigation, and nothing else moves. On a touch screen the text wraps onto further lines instead.

`textColor` `neutral` with `highlight` and `listStyle` at `none` barely sets the current item apart; choose at least one of the three.

Items are matched by `href`, so `current` has to be written the same way as the `href` of the item: with or without a trailing slash, with or without the origin. A `badge` is a string; turn a number into one.
