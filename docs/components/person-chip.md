---
title: PersonChip
group: Display
description: A name with a small face beside it, as one compact chip.
---

# PersonChip

A name with a small face beside it, as one compact chip for tight places: a table cell, a task row, a line of metadata. Without a picture the initial keeps the shape.

```js
import { PersonChip } from '@cape-ui/cape-ui/vue';
```

## Examples

```example person-chip/Parts
Name, picture, no face
`name` alone shows the initial, `image` a picture, and `avatar` switched off drops the face.
```

```example person-chip/TaskAssignees
Who is on a task
Chips name the people in each row; a click on "Take over" adds you.
```

```example person-chip/WithoutAvatar
With a picture, and without the face
`image` takes any source an `img` accepts. `avatar` set to `false` drops the face where a larger one of the same person already stands beside the chip.
```

## API

```api
display/PersonChip
```
