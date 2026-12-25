---
description: Every Cape UI component as an HTML element, for a page without a framework.
---

# HTML elements

Every component is also an HTML element. A page loads two files and writes tags; there is nothing
to install and nothing to build. The elements use the same [controllers of the core](/core) as the
components of every framework.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@cape-ui/cape-ui/dist/cape.css" />
<script src="https://cdn.jsdelivr.net/npm/@cape-ui/cape-ui/dist/html/cape.js"></script>

<cape-button variant="cta">Book berth</cape-button>
```

The element of a component is named after it: `Button` is `<cape-button>`, `DateTimeField` is
`<cape-date-time-field>`. Each component page lists
its options, events and slots, and with HTML chosen above the tables it names them as they are
written here.

## Options

An option is an attribute, in lower case with dashes. A list or an object is written as JSON, or
set as a property from a script.

```html
<cape-tabs value="berths" items='[{"key":"berths","label":"Berths"},{"key":"boats","label":"Boats"}]'></cape-tabs>

<script>
    document.querySelector('cape-tabs').items = [{ key: 'tides', label: 'Tides' }];
</script>
```

## Content

What stands between the tags goes where the component shows its content. A named place takes the
node that carries its name in `slot`; a `<template slot="…">` hands over several nodes at once.

```html
<cape-card>
    <h2>Berth 4</h2>
    <template slot="footer">Free from Thursday</template>
</cape-card>
```

Elements work inside each other as the components do: a field inside `<cape-form-field>` carries
its label, a `<cape-radio>` inside `<cape-radio-group>` belongs to the group, a
`<cape-menu-item>` inside `<cape-menu>` is one of its entries.

An element has no box of its own, so the space between several comes from the `gap` of a grid or
flex container. Margins a container gives its children, as `space-y-4` does, have no effect on it;
a margin in the `class` of the element itself has.

Where a component hands something to its content, such as the `toggle` of a menu's trigger, a node
calls it with `cape-<event>`:

```html
<cape-menu label="Harbour master">
    <button slot="trigger" cape-click="toggle">Harbour master</button>
    <cape-menu-item>Call</cape-menu-item>
</cape-menu>
```

The node may stand inside further elements; the closest one that hands out the name answers.

## Selects and tables

Options are written as in a native select, groups and `disabled` ones included, and `selected` sets the value.

```html
<cape-combobox name="quay" placeholder="Quay">
    <option value="north">North quay</option>
    <option value="south" selected>South quay</option>
</cape-combobox>
```

Rows cannot stand outside a table in HTML, so both tables take a whole `<table>`. `<cape-table>`
styles it. `<cape-data-table>` reads it and adds a search, sorting by a click on a heading and
pages; `numeric` on a `<th>` aligns the column as numbers. With `src` and one row as a pattern the
same element loads its rows from a server, see [List views in HTML](/html-list-views).

```html
<cape-data-table per-page="10" search-placeholder="Search boats">
    <table>
        <thead><tr><th>Boat</th><th numeric>Length (m)</th></tr></thead>
        <tbody><tr><td>Heron</td><td>9.4</td></tr></tbody>
    </table>
</cape-data-table>
```

## Patterns

A place that looks different for every entry, such as an option of a select or the count of a tab,
is written once, as a pattern: a `<template>` with the name of the place in `slot` and `{field}`
where a value goes.

```html
<cape-select-menu name="skipper">
    <option value="ines" data-boat="Heron" data-tone="success">Ines Varga</option>
    <option value="odd" data-boat="Petrel" data-tone="warning" selected>Odd Bakken</option>

    <template slot="option">
        <span style="flex: 1">{label}</span>
        <cape-badge variant="{tone}">{boat}</cape-badge>
    </template>
</cape-select-menu>
```

- **The fields are those of the entry.** An option has `{value}` and `{label}`, and every `data-*` is
  one more: `data-boat-size` is `{boatSize}`. In a list given as JSON or from a script, every key
  of an entry is a field; `{skipper.name}` reads a nested one. What a place hands out besides,
  named in its table of slots, is a field too.
- **The chosen option** shows on the closed field as it does in the list. A combobox and a select
  menu take `<template slot="selected">` for a look of its own there.
- **Values stay text.** They are never read as markup, and an address that would run a script is left out.
- **An attribute that is one placeholder follows a yes or no.** `hidden="{sold_out}"` is there where
  `sold_out` is `true` and gone where it is `false` or missing. Other than that a pattern has no
  conditions, loops or formats.

A `<template>` without a placeholder is plain content. The rows of a table that loads from a server
follow the same rules, see [List views in HTML](/html-list-views#the-pattern-of-a-row).

## Values and forms

An element that holds a value behaves like an input: `value` reads and sets it, `change` and
`input` tell of a new one, and with a `name` it takes part in its form, a reset included. A list
of values is sent as one entry each, a switch that is on as `1`.

```html
<form>
    <cape-multi-select name="services" multiple>
        <option value="water" selected>Fresh water</option>
        <option value="power">Shore power</option>
    </cape-multi-select>
</form>
```

`class` and `style` written on an element reach the component, so a width set there works. `focus()`
goes to the control inside, and what a component exposes, such as `show()` of a tree select, is a
method of its element. An element that was never touched reads the component's own default as its
`value`. Values written in `<option>` are text; numbers are set through `options` from a script.

## Events

A new value is told by `change`, as on an input. Everything else a component emits is an event of
the same name on its element, with what it carries in `detail`. These events do not bubble; listen on the element. A field with a control inside tells
of typing as an input does: `input` for every key, `change` on leaving.

```js
document.querySelector('cape-tabs').addEventListener('change', (event) => show(event.target.value));
document.querySelector('cape-pagination').addEventListener('page-change', (event) => load(event.detail));
```

A component that tells of its own `click`, such as a button, is heard only when it does: a click
on the chevron of a split button opens its menu and reaches no `click` listener of the element.

## Dialogs, notices and questions

A dialog is opened by setting `open` and closes itself on Escape, its backdrop and its close
button. Notices and questions need their host once on the page.

```html
<cape-modal id="details">Berth 4 takes boats up to twelve metres.</cape-modal>
<cape-toast-host></cape-toast-host>
<cape-confirm-host></cape-confirm-host>

<script>
    document.getElementById('details').open = true;
    Cape.toast.success('Berth 4 is free again');

    if (await Cape.ask({ title: 'Release all berths?', variant: 'danger' })) {
        release();
    }
</script>
```

Content of a closed dialog or menu stays in the page, so `getElementById` finds it once the
elements exist. Content written inside a `<template>` is not in the page before that; put
`slot="…"` on the nodes themselves where a script must find them right away.

## Setup

`Cape.configure({ theme, t, locale, http, navigate, icons })` sets what `app.use(cape, …)` sets in a
Vue application, and `icons` the set `provideIcons` takes. Call it right after the script, before
the page has finished loading.

The elements come to life when the page has been read. A script that reads or sets a value right
away waits for that:

```js
Cape.ready.then(() => {
    document.querySelector('cape-slider').value = 40;
});
```

Listening to events and setting options needs no waiting. An element that lacks an option it
cannot do without, such as `meta` of the pagination, waits for it and draws once it is there.

## Elements with an entry of their own

The script from the CDN holds every element. In an application with a build the text editor and the
Heroicons picker join only where they are asked for, because they need packages of their own:

```js
import { include } from '@cape-ui/cape-ui/elements';
import { WysiwygEditor } from '@cape-ui/cape-ui/vue/wysiwyg';

include({ WysiwygEditor });
```

## Limits

- An option that takes a function, such as `fetchOptions`, is set as a property from a script.
- Text between the tags is taken once. To change it later, put it in a `<span>` of your own or
  use an option such as `label` of the button; setting `textContent` of the element wipes what it
  drew.
- The element itself has no box. A margin or a width written on it reaches the component; spacing
  that a parent gives its children by a rule on the child, such as `> * + *`, does not.
- Classes of a page's own stylesheet work everywhere. The two files bring only the classes the
  components use themselves, not Tailwind as a whole.
- The text editor is not part of the two files.
- An element moved out of an open dialog or menu starts again when it is shown the next time; what
  it held as a value stays.
- Content a component draws at two places at once, such as the navigation of `<cape-app-shell>`
  and its drawer, is the page's own where it was opened last and a copy without ids elsewhere.
  Listen on the nodes themselves, not on a copy found by a selector while both are open.

## In a build

An application with a build of its own imports the elements instead of the two files:

```js
import { configure, toast } from '@cape-ui/cape-ui/elements';
```

`configure()` right after the import applies to every element of the page.
