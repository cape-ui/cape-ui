---
title: HoverCard
group: Overlays
description: A preview panel that opens while the pointer rests on its trigger.
---

# HoverCard

A preview panel that opens while the pointer rests on its trigger. It is a preview, never an action: touch has no hover, so everything in it must also be reachable another way.

```js
import { HoverCard } from '@cape-ui/cape-ui/vue';
```

## Examples

```example hover-card/Placement
Side and alignment
`side` is `top`, `bottom`, `left` or `right`; `align` is `start`, `center` or `end`. The default slot is what is hovered, the `content` slot the card.
```

```example hover-card/Person
Who is this
The default slot is the trigger, the `content` slot the card. Moving the pointer from the name into the card keeps it open.
```

```example hover-card/OrderPreview
Previews in a list
One card per row, opening to the right by default. Passing over the rows does not flash them, because each card waits `open-delay` first.
```

```example hover-card/Controlled
Following and switching it off
`open` follows each change; `disabled` opens nothing and closes an open card.
```

## API

```api
overlays/HoverCard
```

## Notes

- The card has no padding of its own and is 288 pixels wide unless `width` says otherwise.
- `side`, `align` and `offset` work as on [Popover](./popover).
