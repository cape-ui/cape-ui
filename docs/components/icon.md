---
title: Icon
group: Icons
order: 1
description: Renders an icon by name, from the set the application registers or from the glyphs the package ships.
---

# Icon

Renders an icon by name from the set the application registers. The library ships no icon set of its own, only the glyphs its components draw. Each of those has a name such as `cape:solid:x-mark`, and an application can replace any of them.

```js
import { Icon, provideIcons } from '@cape-ui/cape-ui/vue';
```

## Examples

```example icon/BuiltIn
All built-in icons
Every glyph a component draws on its own, under the name it is used by: `solid:` for a filled glyph, `outline:` for one drawn with strokes. `BUILTIN_ICONS` holds them.
```

```example icon/OwnSet
Registering your own set
The application hands over its definitions once; `Icon` and every component with an `icon` option, such as `TextField` and `Badge`, then find them by name.
```

```example icon/Replaced
Replacing built-in icons
An entry named `cape:<name>` in the set takes the place of that glyph in every component below: here the chevron, cross, check, search, calendar and stepper signs are drawn square.
```

```example icon/InControls
Built-in icons in controls
A built-in icon is a plain SVG: size it with `h-*` and `w-*`, and it takes the text colour around it. In a `Button` it goes into the `icon` slot.
```

## API

```api
icons/Icon
```

The set is handed over once, as definitions by name:

```vue flavour=vue
<!-- App.vue -->
<script setup>
import { provideIcons } from '@cape-ui/cape-ui/vue';

provideIcons({
    anchor: { box: '0 0 24 24', stroke: true, html: '<path d="M12 8v13M5 13a7 7 0 0 0 14 0M12 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />' },
});
</script>
```

```html flavour=html
<script>
    Cape.configure({
        icons: {
            anchor: { box: '0 0 24 24', stroke: true, html: '<path d="M12 8v13M5 13a7 7 0 0 0 14 0M12 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />' },
        },
    });
</script>
```

A definition has these fields:

| Field | Purpose |
| --- | --- |
| `box` | The `viewBox` of the drawing, such as `'0 0 24 24'`. |
| `html` | The SVG content inside the `<svg>` element, as a string. |
| `stroke` | `true` for an outline icon drawn with strokes, or a number for its stroke width (`true` is 1.5); left out, the shapes are filled. |

## Notes

- Register only the icons the application uses; that is the point of bringing your own set.
- To move a whole application to another icon set, register an entry for every name in `BUILTIN_ICONS`, prefixed with `cape:`, next to your own names. Names you leave out keep the built-in glyph.
- A built-in name is `cape:`, the style and a name of the package's own: `cape:solid:x-mark` is filled, `cape:outline:chevron-down` drawn with strokes. The names are not those of an icon set, and only the glyphs listed above exist; a name that is not in the list renders nothing.
- Where a glyph is shipped in both styles, such as the chevrons, give both the same drawing if your set has one style.
- `Checkbox` and `Switch` draw their own marks, which are part of the control and not icons.
- An unknown name renders nothing. During development the console names it once; a production build stays silent.
- `html` is inserted as it is. Only pass drawings from your own code, never text a user typed.
- An icon has no size of its own; always give it one with classes.
