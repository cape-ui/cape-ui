---
title: RemovableChip
group: Display
description: A value with a cross inside it, to take it out of a list.
---

# RemovableChip

A value that can be taken out of a list: an active filter, a recipient, a tag. The cross sits inside the chip, so a wrapped row keeps every value and its handle together. The chip only emits `remove`; taking the value out is up to you.

```js
import { RemovableChip } from '@cape-ui/cape-ui/vue';
```

## Examples

```example removable-chip/States
Removable and locked
`remove-label` names the cross, which emits `remove`; `disabled` locks it.
```

```example removable-chip/ActiveFilters
Active filters
Each chip removes one filter; the list underneath follows.
```

```example removable-chip/Recipients
Recipients
Values are added through a field and removed through their chip. While the message is on its way, `disabled` locks the crosses.
```

## API

```api
display/RemovableChip
```

## Notes

`remove-label` is required: it is the accessible name and the tooltip of the cross, so say what is removed ("Remove Size M"). The cross is the built-in `cape:solid:x-mark`; an entry of that name in the application's [icon set](./icon) replaces it.
