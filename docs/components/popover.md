---
title: Popover
group: Overlays
description: A floating panel anchored to an element, the base of menus and pickers.
---

# Popover

A floating panel anchored to an element, the base of menus and pickers. You own the trigger and the `open` state; the popover places the panel and asks to be closed with `close`.

```js
import { Popover } from '@cape-ui/cape-ui/vue';
```

## Examples

```example popover/Placement
Side and alignment
`side` is `top`, `bottom`, `left` or `right`; `align` is `start`, `center` or `end`. The popover hangs on its `anchor` and emits `close`.
```

```example popover/ShareLink
Settings under a button
The panel hangs under the element given as `anchor`. A click beside it or Escape emits `close`.
```

```example popover/Snooze
A short list of choices
`align="end"` lines the panel up with the right edge of its trigger, the usual choice at the end of a row.
```

```example popover/QuickNote
A small form beside the trigger
`side="right"` opens next to the anchor. Near the window's edge the panel flips to the side that has room.
```

## API

```api
overlays/Popover
```

## Notes

- `anchor` takes the element or the component the panel hangs on, not a selector.
- The panel has no padding of its own, and it is 260 pixels wide unless `width` says otherwise. `width` set to `null` leaves the width to the content.
- With `backdrop` set to `false` a click outside no longer closes it and the page stays usable; closing is then up to you.
- For a list of actions use [Menu](./menu), which adds the trigger wiring and the keyboard; for a preview on hover use [HoverCard](./hover-card).
