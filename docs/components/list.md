---
title: List
group: Display
description: Rows of one statement each, with hairlines between them.
---

# List

Rows of one statement each: what it is on the left, what it says on the right. `List` draws the hairlines between the rows, `ListItem` is one row. The right side takes a value or a control alike, so a panel of settings and a panel of figures keep the same rhythm.

```js
import { List, ListItem } from '@cape-ui/cape-ui/vue';
```

## Examples

```example list/PlanDetails
Facts about one thing
A `List` holds `ListItem` rows. Each row has `label` and `description` on the left (or in the slots of the same names) and its value in the default slot on the right.
```

```example list/DescriptionVariants
Variants of the second line
`description-variant` is `muted` when the line explains and `danger` when it reports a problem.
```

```example list/TeamMembers
Team members
The `label` slot takes more than text, here an avatar beside the name; the role sits on the right.
```

```example list/NotificationSettings
Settings
A control on the right turns the row into a setting.
```

```example list/Integrations
A row with a problem
`description-variant="danger"` colours the second line when it reports a problem instead of explaining.
```

## API

```api
display/List
display/ListItem
```
