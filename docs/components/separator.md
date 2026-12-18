---
title: Separator
group: Display
description: A hairline between groups.
---

# Separator

A hairline between groups of content, lying or standing. It is decoration by default; set `decorative` to `false` when the split means something a screen reader should announce.

```js
import { Separator } from '@cape-ui/cape-ui/vue';
```

## Examples

```example separator/Orientations
Orientations
`orientation` is `horizontal` (the default) or `vertical`.
```

```example separator/Sections
Between sections
A horizontal line takes the full width; the distance to its neighbours comes from your own spacing.
```

```example separator/Toolbar
Between groups of a toolbar
`orientation="vertical"` stretches to the height of a flex row.
```

## API

```api
display/Separator
```
