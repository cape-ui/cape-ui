---
title: Progress
group: Display
description: A filled bar for how far something has come.
---

# Progress

A filled bar for how far something has come. The variant carries the verdict, so the bar can stand without a sentence beside it.

```js
import { Progress } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks Progress
variants: progress.variants
sizes: progress.sizes
shape: off
wide: true
props: {"value": 64, "ariaLabel": "Course progress"}
variant-note: `primary` is the default.
size-note: `size` is `xs`, `sm` (the default) or `md`.
```

```example progress/Upload
An upload
`value` runs from 0 to `max` (100 by default); the bar turns green when the work is done.
```

```example progress/Quotas
Quotas
The variant follows the figure: `warning` when it is worth a look, `danger` when the limit is reached.
```

```example progress/OwnColour
A colour of your own
`color` takes any CSS colour or a gradient, or a name from the theme's `progress.colors`. It is for a bar that carries no verdict; a verdict stays a variant.
```

```example progress/Checklist
Steps of a checklist
With `max` set to the number of steps, `value` is simply how many are done.
```

## API

```api
display/Progress
```

## Notes

Give the bar an `aria-label` that says what it measures, unless a visible label is tied to it. The sizes are `xs` (2 pixels), `sm` (4 pixels) and `md` (6 pixels).
