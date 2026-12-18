---
title: Slider
group: Forms
description: Picks a number from a range or one of a few named stops.
---

# Slider

Picks a value by dragging: a number between `min` and `max`, or one of a few named stops given as `options`. The value follows the pointer, `commit` fires once when it lets go.

```js
import { Slider } from '@cape-ui/cape-ui/vue';
```

## Examples

```example slider/Forms
Range, named stops, locked
`min`, `max` and `step` run a plain number; `options` snaps to a few named stops; `disabled` locks the handle.
```

```example slider/Budget
A number in a range
`min`, `max` and `step` bound the value; `min-label` and `max-label` name the two ends.
```

```example slider/ImageQuality
A few named stops
With `options` the handle snaps to the stops and the labels sit under the rail.
```

```example slider/SaveOnRelease
Saving when the handle is let go
The figure follows the drag; the request goes out on `commit`, once per change.
```

## Notes

The handle takes the arrow keys, Home and End. Give it a name with `aria-label`.

## API

```api
forms/Slider
```
