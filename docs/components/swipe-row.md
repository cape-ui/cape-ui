---
title: SwipeRow
group: Display
description: A row of slides a thumb moves through, one per view.
---

# SwipeRow

A row of slides a thumb moves through: one `SwipeSlide` per view, snapping into place, a dot per slide underneath and no scrollbar. By default it is a swipe row on a phone only and an ordinary flex row from the `sm` breakpoint up, because a pointer handles a wide row well.

```js
import { SwipeRow, SwipeSlide } from '@cape-ui/cape-ui/vue';
```

## Examples

```example swipe-row/Reviews
A row at every width
A `SwipeRow` holds `SwipeSlide` children. `always` keeps one slide per view on any screen. Swipe or scroll sideways; the position is read from the row's exposed `active` and `slides`.
```

```example swipe-row/Dots
With and without dots
`dots` shows the position under the row and is on by default.
```

```example swipe-row/StatCards
Figures side by side, swiped on a phone
On a wide screen the cards share the row. Narrow the window below 640 pixels and they become slides with dots.
```

## API

```api
display/SwipeRow
display/SwipeSlide
```

## Notes

The slides bring no look of their own: frame, padding and colours come from classes on `SwipeSlide` or from what is inside. The dots are an indicator and not a control. `SwipeRow` exposes `active` (index of the slide in view) and `slides` (their number).
