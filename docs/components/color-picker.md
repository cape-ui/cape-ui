---
title: ColorPicker
group: Forms
description: A hex field with a swatch that opens a colour picker.
---

# ColorPicker

A hex field with a swatch beside it. The swatch opens a picker with a colour plane, a hue rail and a palette; the value is always a hex string, whatever format the picker shows.

```js
import { ColorPicker } from '@cape-ui/cape-ui/vue';
```

## Examples

```example color-picker/BrandColour
Picking a colour
Type a hex value or open the swatch. The preview follows every change.
```

```example color-picker/Options
Options
`alpha` adds an opacity rail, `copyable` switched off removes the copy button, `disabled` locks the field.
```

```example color-picker/Overlay
With opacity
`alpha` adds an opacity rail; below full opacity the value becomes `#rrggbbaa`.
```

```example color-picker/CalendarColours
A house palette
`presets` replaces the palette with the application's own colours, `formats` limits the switch; with a single format it disappears.
```

## Notes

The plane and the rails take the arrow keys, ten steps at a time with Shift. Pass the picker's wording through `labels` (`open`, `plane`, `hue`, `alpha`, `presets`, `copy`, `copied`) to translate it.

## API

```api
forms/ColorPicker
```
