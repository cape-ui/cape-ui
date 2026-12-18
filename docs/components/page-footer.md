---
title: PageFooter
group: Layout
description: The quiet strip at the bottom of a page.
---

# PageFooter

The quiet strip at the bottom of a page: a line above, small muted text, one side for a note and one for what belongs at the end. It has no options, only two slots.

```js
import { PageFooter } from '@cape-ui/cape-ui/vue';
```

## Examples

```example page-footer/WithLinks
With links at the end
Two parts: the default slot at the start and the `end` slot at the far side, which lays its children out in a row. When the footer gets too narrow, the end moves below the text.
```

```example page-footer/Simple
A line of text
The default slot is the start of the footer.
```

```example page-footer/Status
The footer of an application
Room for the state of the application, its version and a small action.
```

## API

```api
layout/PageFooter
```

## Notes

It is made for the `footer` slot of `AppShell`, where it spans the full width beneath navigation and content. Links and buttons inside keep their own look; give links a hover colour as in the second example.
