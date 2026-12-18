---
title: Tooltip
group: Overlays
description: A short label that appears beside an element on hover or keyboard focus.
---

# Tooltip

A short label that appears beside an element on hover or keyboard focus. It names or explains, in plain text; anything to click belongs in a popover.

```js
import { Tooltip } from '@cape-ui/cape-ui/vue';
```

## Examples

```example tooltip/Placement
Placement
`placement` is `top`, `right`, `bottom` or `left`; `delay` sets the wait in milliseconds. `text` is what it says.
```

```example tooltip/Basic
Explaining a control
Wrap the element and pass the `text`. The tip is anchored to the element, not to the pointer.
```

```example tooltip/Truncated
The full text of a cut-off name
A tooltip carries what `truncate` hides. Classes on the tooltip land on its wrapper, so it can take part in a flex row.
```

```example tooltip/Disabled
On a disabled button
A disabled button says why through its tooltip; an empty `text` shows nothing.
```

## API

```api
overlays/Tooltip
```

## Notes

- It opens on hover and on keyboard focus, never on touch, and closes on Escape or a press. Never put information there that is needed to use the page.
- `IconButton` already shows its `label` as a tooltip; do not wrap it in a second one.
