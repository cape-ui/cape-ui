---
title: DateRangeField
group: Dates
description: A span of days, picked from two months side by side.
---

# DateRangeField

A span of days: the first click starts it, the second ends it, the footer applies it. As a `field` it also reads a typed span, as a `filter` it is a toolbar trigger; for a single day or moment take [DateTimeField](./date-time-field).

```js
import { DateRangeField } from '@cape-ui/cape-ui/vue';
```

## Examples

```looks DateRangeField
variants: select.variants
sizes: field.sizes
states: disabled
class: w-60
model: {"from": "2027-02-15", "to": "2027-02-19"}
empty: {"from": null, "to": null}
props: {"locale": "en-GB", "placeholder": "Period"}
variant-note: `field` is the default and has a typed input; a `filter` takes the primary colour while a span is set.
size-note: `size` is `sm`, `md` (the default) or `lg`, the heights of every field.
state-note: `disabled` locks it.
```

```example date-range-field/Booking
A booking period
The value is `{ from, to }`, both `YYYY-MM-DD` or `null`. `min` closes the days before the season opens.
```

```example date-range-field/InvoiceFilter
Period filter with shortcuts
`variant="filter"` is a toolbar trigger that is tinted while a span is set. A shortcut carries `from` and `to`, or a `range()` function for spans that depend on today, and applies at once.
```

```example date-range-field/Leave
One month, fixed limits
`months` sets how many months stand side by side; `min` and `max` keep the span inside the leave year.
```

## API

```api
dates/DateRangeField
```

## Notes

- A span of one day has the same `from` and `to`. Clearing sets both to `null`.
- The `field` variant reads typed spans such as `8.9. – 16.9.2027` on blur or Enter.
- Days are meant in the browser's local time; the value carries no time zone.
