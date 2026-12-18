---
title: FieldGroup
group: Inline editing
order: 2
description: A framed row of labelled values, some of them editable in place.
---

# FieldGroup

A framed row of label-over-value segments, for the key facts at the top of a record page. A `FieldSegment` shows a value, an `EditSegment` opens a small editor for a number or text, a `ChoiceSegment` offers a few options; the two editable ones follow the same `saving` and `error` contract as [InlineEdit](./inline-edit).

```js
import { FieldGroup, FieldSegment, EditSegment, ChoiceSegment } from '@cape-ui/cape-ui/vue';
```

## Examples

```example field-group/Shipment
A shipment at a glance
A `FieldGroup` with its `label` holds `FieldSegment` parts, each a `label` over a `value`; `EditSegment` and `ChoiceSegment` are segments that can be edited. `state` colours a segment, `emphasize` weights it, `mono` and `copy` suit a number that is copied.
```

```example field-group/Variants
Variants, states and segment options
`FieldGroup` takes `variant` (`neutral`, `success`, `warning`, `danger`) and `muted`. `FieldSegment` takes `state` with the same four values, and `emphasize`, `mono`, `copy`.
```

```example field-group/ProductSheet
Editing in place
`EditSegment` and `ChoiceSegment` emit `save` only when the value changed. The simulated server refuses a weight above 30 kg, and freight for anything lighter than 5 kg; the cross on the message brings the former choice back.
```

```example field-group/Stock
Variant of the whole group
`variant` tints the frame for a group whose state matters as a whole: `neutral`, `success`, `warning` or `danger`. `muted` is the quiet surface for secondary facts.
```

## API

```api
editing/FieldGroup
editing/FieldSegment
editing/EditSegment
editing/ChoiceSegment
```

## Notes

- A segment that can be edited or copied is a button: Tab reaches it, Enter and Space do what a click does, and the arrow keys walk the options of a `ChoiceSegment`. Once the list or the editor closes, the segment has the focus again.
- An `interactive` `FieldSegment` inside a control of your own takes `expanded` for whether what it opens is open.
- An `EditSegment` closes its editor when `saving` returns to false without an `error`; with one it stays open and shows the message.
- A message in place of a value has a cross. Closing it shows the value from before and emits `cancel`; so does leaving the editor of an `EditSegment`, and picking the current option of a `ChoiceSegment` again. Clear `error` on it, as on the next `save`.
- An option of a `ChoiceSegment` is `{ value, label, hint?, state? }`; the `state` of the chosen option becomes the dot of the segment.
