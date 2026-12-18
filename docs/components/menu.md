---
title: Menu
group: Overlays
description: A list of actions or choices that opens from a trigger.
---

# Menu

A list of actions or choices that opens from a trigger. The trigger is yours, the menu hands it a `toggle`; an item closes the menu when it is chosen.

```js
import { Menu, MenuItem, MenuGroup, MenuSeparator, MenuSub } from '@cape-ui/cape-ui/vue';
```

## Examples

```example menu/Items
Every part of a menu
A `Menu` opens from its `trigger` slot on `click` or as a `context` menu and aligns `start` or `end`. Inside: `MenuGroup` with a `label`, `MenuItem` (with `description`, `checked`, `multiple`, `keep-open`, `disabled`, `href`, `variant="danger"`), `MenuSub` and `MenuSeparator`.
```

```example menu/RowActions
Row actions with a submenu
The usual three dots at the end of a row. `MenuSub` opens a second level and shows the current choice beside its label; `variant="danger"` marks what cannot be undone.
```

```example menu/ViewOptions
Choices that stay
`checked` turns an item into a choice with a check mark. With `multiple` it is a checkbox and the menu stays open while several are switched.
```

```example menu/Account
An account menu
Items with a `description`, a link through `href` and a disabled entry. `width="content"` lets the menu grow with its longest entry.
```

```example menu/ContextMenu
A context menu
`trigger="context"` opens the menu at the pointer on a right-click, or on a long press on touch screens.
```

## API

```api
overlays/Menu
overlays/MenuItem
overlays/MenuGroup
overlays/MenuSeparator
overlays/MenuSub
```

## Notes

- The `trigger` slot must contain a focusable element, normally a button that calls `toggle` on a click; the menu sets `aria-haspopup` and `aria-expanded` on it. In a context menu the slot is the area that answers the right-click and needs no click handler.
- Keyboard: Arrow down or up on the trigger opens the menu, the arrows move through it, Arrow right and left enter and leave a submenu, Escape closes and returns focus to the trigger.
- An item closes the whole menu on click. `keep-open` prevents that; choices with `multiple` stay open by themselves.
- The default slot also receives `close`, for content that is not a `MenuItem`.
- A `MenuItem` with `href` opens in a new tab. For a link inside the application set `target="_self"` on that item.
