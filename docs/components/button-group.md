---
title: ButtonGroup
group: Actions
order: 2
description: Joins neighbouring buttons into one strip.
---

# ButtonGroup

Joins the buttons placed directly inside it into one strip with shared seams. It is made for `variant="outlined"` buttons of one size; anything that is not a `Button` stays outside the group.

```js
import { Button, ButtonGroup } from '@cape-ui/cape-ui/vue';
```

## Examples

```example button-group/Joined
Joined buttons
The group joins the `Button` children into one strip with a shared hairline; beside it the same buttons on their own. `aria-label` names the group for screen readers.
```

```example button-group/CalendarRange
Switching a range
Three views of the same calendar. The group only joins the buttons; which one is current is the application's state, told with `aria-pressed`.
```

```example button-group/Pager
Stepping through records
Previous and next as one control, each disabled at its end of the list.
```

```example button-group/ExportFormats
Related actions as a pill
The radius level `radius-pill` as class rounds the two ends fully; the levels are listed under Theming.
```

## API

```api
actions/ButtonGroup
```
