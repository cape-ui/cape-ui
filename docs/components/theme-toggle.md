---
title: ThemeToggle
group: Layout
description: A sun or moon button that asks for the other colour scheme.
---

# ThemeToggle

A sun or moon button that asks for the other colour scheme. It only reports the wish as its value; putting the scheme into effect is the application's part.

```js
import { ThemeToggle } from '@cape-ui/cape-ui/vue';
```

## Examples

```example theme-toggle/States
Light and dark
The value is a boolean: off shows the moon and offers dark, on shows the sun and offers light.
```

```example theme-toggle/Preview
Switching a preview
The value decides whether the box carries the class `dark`. Here the class sits on the box instead of the document, so only the box changes.
```

```example theme-toggle/FollowSystem
Following the system until the person chooses
The scheme of the system is read once the component is mounted. The first click on the button replaces it with the person's own choice.
```

## API

```api
layout/ThemeToggle
```

## Notes

In an application the class belongs on the root element, where the `dark:` variants of every component look for it. Set it at the start and with every new value:

```js
document.documentElement.classList.toggle('dark', dark);
```

Store the choice wherever the application keeps preferences and apply it before the first paint to avoid a flash.

A `dark` class on an ancestor cannot be taken back further in. The boxes above therefore set their two looks with their own style rules and hold nothing that depends on `dark:` variants; on a page that is already dark, a component inside them would stay dark in the light state. That is also why the button stands outside the box.

To offer following the system as an answer of its own, take [ThemeSwitch](./theme-switch).
