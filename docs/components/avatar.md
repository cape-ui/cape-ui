---
title: Avatar
group: Display
description: A round face for a person or an agent.
---

# Avatar

A round face for a person or an agent. Without a picture, or when the picture fails to load, the initials of `name` keep the shape.

```js
import { Avatar } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks Avatar
sizes: avatar.sizes
shape: off
props: {"name": "Solveig Aandahl"}
size-note: `size` runs from `2xs` (20 pixels) to `lg` (40 pixels); `md` is the default. `name` gives the initials, `src` a picture.
```

```example avatar/Participants
Who is in a meeting
Overlapping avatars show a group at a glance; a counter stands in for the rest.
```

```example avatar/Comments
Beside a comment
A small avatar places each entry of a thread.
```

## API

```api
display/Avatar
```

## Notes

Leave `alt` empty when the name stands beside the avatar, so a screen reader does not read it twice. An avatar that stands alone needs `alt`.
