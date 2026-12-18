---
title: Radio
group: Forms
description: One choice out of a few that are all visible.
---

# Radio

One choice out of a few options that are all on show. `RadioGroup` holds the value and hands it to the `Radio` buttons inside; each `Radio` sits in a `<label>` with its words.

```js
import { Radio, RadioGroup } from '@cape-ui/cape-ui/vue';
```

## Examples

```example radio/Orientations
Orientations
A `RadioGroup` holds `Radio` children. `orientation` is `vertical` (the default) or `horizontal`; `disabled` locks the whole group or a single radio.
```

```looks Radio
sizes: choice.sizes
states: disabled
shape: off
model: "window"
props: {"value": "window", "ariaLabel": "Window seat"}
size-note: `size` is `sm`, `md` (the default) or `lg`. Set on a `RadioGroup` it applies to every radio inside.
state-note: `disabled` locks a single radio, or the whole group when set there.
```

```example radio/Shipping
Choosing one of a few
The group holds the chosen value, every radio its own as `value`. A single `disabled` radio stays visible but cannot be picked.
```

```example radio/BillingPeriod
Side by side
`orientation="horizontal"` lays short options out in a row.
```

```example radio/BackupPlan
Without a group
A `Radio` also holds the chosen value itself, for options spread over a layout of their own such as cards. Give them one `name`.
```

## Notes

Inside a group the arrow keys move the choice and Tab leaves it, as with native radio buttons. Name the group with `aria-label` when no visible heading does.

## API

```api
forms/RadioGroup
forms/Radio
```
