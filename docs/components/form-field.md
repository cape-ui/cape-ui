---
title: FormField
group: Forms
order: 1
description: A control with its label, hint, description and error.
---

# FormField

Wraps a control with its label, an optional hint and description, and the error under it. Cape controls inside pick up the label and the invalid state on their own; `FieldCaption` is the same small caption for a value that is not a control.

```js
import { FormField, FieldCaption } from '@cape-ui/cape-ui/vue';
```

## Examples

```example form-field/Variants
Variants and parts
`variant` is `caption` or `label`. The parts of a field: `label`, `hint` at the label's end, `description`, the `required` mark and `error` under the control.
```

```example form-field/SignUp
A form that validates
Submit it empty: each refused value is explained at its field through `error`, and the field turns red without an option of its own.
```

```example form-field/Settings
Sentence-case labels
`variant="label"` suits long settings forms. `hint` sits at the label's end, `description` between label and control.
```

```example form-field/Captions
Captions over plain values
`FieldCaption` gives read-only values the same caption a field has, so a summary lines up with the form it came from.
```

## API

```api
forms/FormField
forms/FieldCaption
```
