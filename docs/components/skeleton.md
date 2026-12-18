---
title: Skeleton
group: Display
description: The shape of content that has not arrived yet.
---

# Skeleton

The shape of content that has not arrived yet. It reserves the room, so nothing jumps when the data lands: a loading view is the finished view drawn in grey, not a spinner on an empty page.

```js
import { Skeleton } from '@cape-ui/cape-ui/vue';
```

## Examples

```example skeleton/Variants
Variants
`variant` is `block`, `text` or `circle`.
```

```example skeleton/CustomerCard
A card that loads
A `circle` for the face, `text` for the lines, a `block` for the button. After the simulated request the content takes exactly their place.
```

```example skeleton/LoadingRows
Rows of a table
One block per cell, in the widths the values will have.
```

```example skeleton/Article
A picture and a paragraph
`lines` sets the rows of a `text` skeleton; the last one stops short like the last line of a paragraph.
```

## API

```api
display/Skeleton
```

## Notes

A skeleton is hidden from screen readers. Mark the region that loads with `aria-busy="true"` so they learn about the wait.
