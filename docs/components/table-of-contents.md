---
title: TableOfContents
group: Layout
description: The headings of a page as links, with the one being read marked.
---

# TableOfContents

The headings of a page as links, with the one being read marked. It finds each heading by its `id` and follows the scrolling of the window.

```js
import { TableOfContents } from '@cape-ui/cape-ui/vue';
```

## Examples

```example table-of-contents/Handbook
An article with its own headings
`items` lists the headings, each with `id`, `label` and `level`. `title` replaces "On this page", `offset` is the distance from the top of the window at which a heading counts as reached. A click jumps to the heading.
```

## API

```api
layout/TableOfContents
```

## Notes

It watches the window, not a box that scrolls on its own: a heading counts as reached once its top is within `offset` pixels of the top of the window. Inside a dialog or a panel with its own scrollbar nothing would ever be marked. That is why the example here uses headings of the page itself.

Set `offset` to the height of whatever sticks to the top of the page, plus a little air; under an `AppShell` header 88 works well. Give the headings a `scroll-margin-top` no larger than `offset`, so that a click lands them below the header and within the line; `Prose` gives its headings 5rem.

Every `id` has to be unique on the page and present when the list is mounted or its `items` change. At the very bottom of the page the last heading is marked even if it never reached the line.
