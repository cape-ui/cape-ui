---
title: ThemeSwitch
group: Layout
description: Three answers to one question. Follow the system, stay light or stay dark.
---

# ThemeSwitch

Three answers to one question: follow the system, stay light or stay dark. It only reports the wish as its value; putting the scheme into effect is the application's part.

```js
import { ThemeSwitch } from '@cape-ui/cape-ui/vue';
```

## Examples

```example theme-switch/Basic
System, light and dark
The value is `system`, `light` or `dark`. Each icon carries its name as a tooltip and for screen readers.
```

```example theme-switch/Preview
Switching a preview
With `system` the box follows the device, also when the device changes its mind. Here the class `dark` sits on the box instead of the document, so only the box changes.
```

```example theme-switch/Sizes
Two sizes
`md` stands beside 36px fields, `sm` in a dense toolbar.
```

## API

```api
layout/ThemeSwitch
```

## Notes

In an application the class belongs on the root element, where the `dark:` variants of every component look for it. Set it at the start, with every new value and whenever the system changes:

```js
const system = window.matchMedia('(prefers-color-scheme: dark)');

function apply(scheme) {
    const dark = scheme === 'system' ? system.matches : scheme === 'dark';
    document.documentElement.classList.toggle('dark', dark);
}
```

Store the choice wherever the application keeps preferences and apply it before the first paint to avoid a flash. A page rendered on a server that does not know the choice yet passes `null`, and none of the three is marked until it does.

For a single button that only flips between light and dark, take [ThemeToggle](./theme-toggle).
