---
title: PageLinks
group: Layout
description: The links to the previous and the next page at the end of a page.
---

# PageLinks

The links to the previous and the next page at the end of a page, for content that is read in order. Give it the two neighbours; this documentation ends its pages with it.

```js
import { PageLinks } from '@cape-ui/cape-ui/vue';
```

## Examples

```example page-links/Chapters
Stepping through a guide
`previous` and `next` are the neighbours of the current chapter. On the first chapter there is no `previous` and the tile is left out; a click emits `navigate`.
```

```example page-links/OnlyNext
A first page
A single `next` keeps its place on the right. A title that does not fit is cut off.
```

## API

```api
layout/PageLinks
```

## Notes

`navigate` is emitted with `(link, event)`, the link being the object you passed; prevent the default to route by yourself. With neither `previous` nor `next` nothing is rendered at all.
