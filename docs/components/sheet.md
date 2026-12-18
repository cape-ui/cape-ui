---
title: Sheet
group: Overlays
order: 3
description: A panel that rises from the bottom edge or slides in from the right.
---

# Sheet

A panel that rises from the bottom edge or slides in from the right, for a menu, a form or a whole screen. Like a modal it shows what `open` says and asks to be closed with `close`.

```js
import { Sheet } from '@cape-ui/cape-ui/vue';
```

## Examples

```example sheet/Sides
Sides and options
`side` is `bottom` or `right`. `full` takes the whole height, `divided` draws lines under the header and above the footer, with `handle-only` only the handle and the header start a drag. The parts: handle, `title`, `description`, the `actions` slot, the close button from `close-label`, the body and the `footer` slot.
```

```example sheet/Filters
A filter sheet
`side="right"` slides in at full height. The filters are edited on a copy and only applied by the button in the `footer` slot.
```

```example sheet/Actions
Actions from the bottom
The default: a bottom sheet as high as its content, the usual place for a short list of actions on a phone. It can be dragged down to close.
```

```example sheet/Details
A record beside the list
A wider right sheet set with `panel-class`, with `description` under the title and `divided` lines around the content.
```

## API

```api
overlays/Sheet
```

## Notes

- The overlay, Escape, the close button and dragging a bottom sheet down all emit `close`. The close button only exists when `close-label` is set.
- A right sheet has no handle and does not drag. In a bottom sheet a content that does not scroll drags too; `handle-only` leaves the content every gesture.
- Slots: default, `title`, `actions` (beside the title), `footer`.
- It joins the same stack as modals, so a sheet opened from a modal lands above it.
