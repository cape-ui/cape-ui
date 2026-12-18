---
title: DateTimeField
group: Dates
description: A field for a moment, a day or a time of day.
---

# DateTimeField

A field for a moment, a day or a time of day. The value can be typed in the common shapes or picked from a calendar and two clock columns, where the choice is a draft until it is applied; for a span of days take [DateRangeField](./date-range-field).

```js
import { DateTimeField } from '@cape-ui/cape-ui/vue';
```

## Examples

```example date-time-field/Modes
Modes and variants
`mode` is `datetime`, `date` or `time`. `variant` is `field` or `button`, an icon button that opens the same panel; `disabled` locks it.
```

```looks DateTimeField
variants: field, button
sizes: field.sizes
states: disabled
options: {"quiet": {"variant": "button", "buttonVariant": "quiet"}, "secondary": {"variant": "button", "buttonVariant": "secondary"}, "primary": {"variant": "button", "buttonVariant": "primary"}, "outlined": {"variant": "button", "buttonVariant": "outlined"}, "danger": {"variant": "button", "buttonVariant": "danger"}, "active": {"variant": "button", "buttonVariant": "active"}, "plain": {"variant": "button", "buttonVariant": "plain"}}
model: "2027-02-15"
props: {"mode": "date", "locale": "en-GB", "labels": {"open": "Change the day"}}
variant-note: `field` is the default.
size-note: `size` is `sm`, `md` (the default) or `lg`.
state-note: `disabled` locks it.
option-note: The `button` variant takes a `button-variant`, one of the looks of an icon button.
```

```example date-time-field/Callback
Arranging a call back
The default mode is `datetime`; the value is an ISO string. `minute-step` sets the grid of the minute column.
```

```example date-time-field/DeliveryDay
A day within limits
`mode="date"` gives a `YYYY-MM-DD` model. `min` and `max` close the days outside, `shortcuts` offer the usual answers above the calendar.
```

```example date-time-field/OpeningHours
Opening hours
`mode="time"` leaves the calendar out; the value is `HH:MM`.
```

```example date-time-field/Reminder
Only the button
`variant="button"` is the bare trigger for a view that writes the value out itself.
```

## API

```api
dates/DateTimeField
```

## Notes

- Typed input is read on blur or Enter: `8.9.2027 14:00`, `08.09.27`, `2027-09-08 14:00`, or just `14:00`, which keeps the day. What cannot be read marks the field as invalid and leaves the value alone.
- Everything works in the browser's local time. The `datetime` value is the moment in UTC, as `toISOString()` writes it.
- Month and weekday names follow `locale`, the picker's own words come from `labels`.
