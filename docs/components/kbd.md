---
title: Kbd
group: Display
description: One key of a keyboard shortcut.
---

# Kbd

One key of a keyboard shortcut. Pass the label the platform shows (`⌘`, `Ctrl`, `Esc`); a combination is several `Kbd` side by side.

```js
import { Kbd } from '@cape-ui/cape-ui/vue';
```

## Examples

```example kbd/ShortcutList
A list of shortcuts
One `Kbd` per key, as `value` or as slot content.
```

```example kbd/CommandHints
Hints beside commands
The key stands at the end of the command it triggers. Move onto one of the commands with Tab and press any of the keys.
```

## API

```api
display/Kbd
```
