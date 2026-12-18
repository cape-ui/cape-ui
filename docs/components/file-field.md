---
title: FileField
group: Forms
description: A drop zone that picks files and lists what was chosen.
---

# FileField

A drop zone that opens the file picker on click and takes files dropped on it. The value is the chosen `File`, or a `FileList` with `multiple`; the field lists what was chosen and lets each file be removed.

```js
import { FileField } from '@cape-ui/cape-ui/vue';
```

## Examples

```example file-field/States
Label, hint and disabled
`label` words the zone, `hint` adds a line under it, `disabled` locks it.
```

```example file-field/Invoice
One document
`accept` narrows the picker, `hint` says what is allowed. Once a file is chosen, the zone makes way for it.
```

```example file-field/Attachments
Several files and what they add up to
With `multiple` the zone stays and the files line up below it. The value is a `FileList`, read here for count and size.
```

```example file-field/Portrait
Refusing a file
The field takes what the browser hands it; checking size and type is the application's part, said through `FormField`'s `error`.
```

## Notes

The field never uploads. Send the chosen `File` objects with your own request, for instance in a `FormData`.

## API

```api
forms/FileField
```
