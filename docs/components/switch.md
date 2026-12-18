---
title: Switch
group: Forms
description: Turns something on or off, with immediate effect.
---

# Switch

Turns a setting on or off, with effect at once. Where the answer only counts once a form is sent, a `Checkbox` is the better fit.

```js
import { Switch } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks Switch
variants: switch.variants
sizes: switch.sizes
states: disabled
shape: off
model: true
props: {"ariaLabel": "Reminders"}
variant-note: `primary` is the default; the variant colours the switch while it is on.
size-note: `size` is `sm` for a dense row or `md` (the default).
state-note: `disabled` locks it.
```

```example switch/Meaning
What being on means
`variant="danger"` for a state to be careful about, `variant="success"` for one that is good news. Inside a `FormField` the label points at the switch.
```

```example switch/Notifications
Settings that save themselves
Each switch saves on its own; the row says when the change has arrived.
```

```example switch/PublicLink
Taking a change back
When the server refuses, the switch returns to where it was and the row says why. The first switch here always fails.
```

## API

```api
forms/Switch
```
