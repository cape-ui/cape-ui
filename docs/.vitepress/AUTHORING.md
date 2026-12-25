# Writing a component page

One page per component at `docs/components/<slug>.md`, its live examples as real single-file
components at `docs/examples/<slug>/<Name>.vue`. The page shows each example running and its
source; the options table is generated from the component's source.

The reference to copy is `docs/components/button.md` with `docs/examples/button/`.

## The page

````md
---
title: Button
group: Actions
order: 1
description: Starts an action or leads somewhere.
---

# Button

Starts an action or leads somewhere. One or two sentences: what it is for, and the one thing
worth knowing before using it.

```js
import { Button } from '@cape-ui/cape-ui/vue';
```

## Examples

```example button/Saving
Saving with feedback
`loading` shows a spinner and blocks a second click until the request is back.
```

## API

```api
actions/Button
```
````

- `group` is one of: Actions, Forms, Selects, Dates, Inline editing, Overlays, Display, Layout,
  Icons, Data. `order` sorts inside the group (omit to sort by title).
- An `example` block names the file below `docs/examples/` without `.vue`; its first line is
  the title, the following lines one or two sentences of description (inline Markdown).
- A `looks` block stands for the cards "Variants", "Sizes", "Shapes", "Options" and "States", in that order,
  and needs no example file. Its first line names the component (` ```looks Button `), each
  further line is `key: value`: `variants`, `sizes` and `states` are either a list (`sm, md`) or
  a table of the theme (`button.variants`), whose keys then are the list, so a new value shows
  up on its own. `content` is the text inside, `icon` an icon inside, `props`, `model` and
  `empty` are JSON (`empty` shows every variant a second time without a value), `class` goes on
  every instance, `wide: true` stacks them, `shape: off` leaves the shapes card out for what is
  always round, `shape-props` adds props to the shapes card only, `options` is a JSON map from
  a caption to the props that show it (the card "Options", for switches that are neither look
  nor state), `trigger` names a button that opens what only shows on a click (a modal), and `variant-note`, `size-note`, `option-note` and `state-note` are the captions. Every page of
  a component with a variant or a size opens with it; never write these cards by hand.
- An `api` block lists component files below `src/vue/` without `.vue`, one per line. Closely
  related parts share a page: `Menu` with `MenuItem`, `MenuGroup`, `MenuSeparator`, `MenuSub`.
  The tables come from the component: a prop's docblock, a docblock before each entry of
  `defineEmits([...])`, and an HTML comment directly before the first `<slot>` of each name. What a
  slot hands its content is read from the `<slot>` tag. A new event or slot gets its description in
  the same change.
- The tables and the text of a page speak of options, events and slots by name alone (`open`, "the
  `icon` slot", "the value"), never in the notation of a framework (`v-model:open`, `#icon`,
  `:open="false"`, "prop"). The tables put each name into the spelling of the chosen framework, an
  option named in a description included. Never write such a table by hand.
- Add a short `## Notes` section only for something a reader would otherwise get wrong:
  a required provider, a keyboard contract, a rule of use. No section for its own sake.

## Examples

Keep it minimal, in the spirit of the Angular Material documentation: the essentials, shown,
not explained at length.

- Two to five examples per page, more where naming every value needs it. The first is the plainest useful use; the rest are things
  people do in practice: a form that validates, a list that filters, a dialog that saves.
  Never a mere list of every option.
- Every example is a situation from an imagined application, with believable content. All
  names, companies, people and figures are invented. Never copy from a real application.
- An example is self-contained: `<script setup>`, imports from `@cape-ui/cape-ui/vue`
  and `vue` only, its own state. It works when clicked: buttons do something visible.
- Simulate a server with a `setTimeout` promise. No network requests.
- Layout with Tailwind classes; colours from the tokens (`text-cape-neutral-500`,
  `bg-cape-primary-50`), each with its `dark:` variant.
- Under 60 lines where possible. No comments in the code.
- Nothing may touch `window` or `document` while the component is set up; examples are also
  rendered on the server. Use `onMounted` for that.
- English wording, sentence case.

## When to use which

A component whose variants mean something different says when each one fits, never in prose:

- One line per value in `src/core/usage/index.js`, keyed by theme section and axis (`button`, `select`). The variant card
  shows it beside the value, or below it where the value is too wide; `npm run usage` writes the same lines into `AGENTS.md`, between
  `<!-- usage:Component.axis -->` markers. `npm run test:core` fails when a value lacks its line
  or `AGENTS.md` is behind.
- The tables of class hooks and theme sections in `docs/theming.md` come from the components: after a new
  class, `data-*` attribute or theme section, run `npm run theming`. The same test fails when they are behind.
- Where values are used together, such as the buttons of a toolbar and a dialog, one example
  named **In use**, the first after the card, shows how; each part is captioned with the
  variants it uses.
- Size and shape mean the same everywhere and carry no lines per component.

## Frameworks

Every page except a framework's own guide is written without naming a framework: no "in Vue",
no table or section per framework. Code that differs per framework is shown in tabs, one per
framework; the choice sits at the code block, holds for every block of the site and is
remembered.

What a component page says holds in every framework: behaviour, settings, what the server answers,
rules. The settings and methods of the controllers (`defaults`, `setFilter()`) are named the same
everywhere, so their tables stand there once. How they are called differs: a few lines go into tabs,
a whole guide onto a page of the framework, such as `docs/vue-list-views.md`. The component page
links to it with `<DocGuide topic="lists" />`, which follows the chosen framework. Names such as
`useDataTable` or `provideIcons` never stand in the text of a component page.

The frameworks are one list, `.vitepress/theme/frameworks.js`: name, code language, logo and
guide pages (`guides`, shown in the sidebar). The tabs, the framework choice of the configurator, the logo row of the home page
and the Frameworks group of the sidebar come from it. The configurator and the tabs share one
choice. A new framework is one entry there plus its versions of the code.

An entry also says how its framework writes what the API tables list. `names` turns an option, an
option bound both ways, an event and a slot into its spelling, with a `hint` where something works
another way there. `components` names the few components that differ: another file to read the
tables from, or `null` where the framework has none. `topics` says per topic of `DocGuide` where
the framework's guide is, and in `note` what it covers or what is not possible there.

Outside the examples, consecutive fences marked `flavour=<key>` become one block with tabs:

````md
```bash flavour=vue
npm install @cape-ui/cape-ui
```

```html flavour=html
<script src="…/cape.js"></script>
```
````

Code that runs on the server, such as a mail, takes a key of `SERVER_LANGUAGES` in the same file:
`flavour=node`, `flavour=php`. Its choice is remembered on its own.

A tab with nothing to do for its framework says so in a comment of that language. `npm test` in
`playground` draws every `flavour=html` block and runs its script.

## The HTML way of an example

A card offers HTML when one of these is true:

- It is a `looks` card. Its HTML is written from the same settings as its Vue.
- Its example is markup alone: no state, no logic, no directives. Its HTML is derived while the
  site is built (`.vitepress/markdown/htmlFlavour.ts`).
- A file of the same name ending in `.html` lies beside the example, such as
  `examples/modal/Details.html`. It holds what a page would write, a `<script>` included where the
  example needs one, and wins over a derived version.

The preview stays the Vue example. Write the HTML so that it shows the same thing, with the same
invented names and values. `npm test` in `playground` draws every piece of HTML the docs show and
fails on an error or an unknown element (`tests/docs-html.spec.js`).

## Everything shown has a name

The documentation is read by people who instruct an assistant, not by people who write the
code. A reader must see what can be talked about and by which word; a look or a part without
its name cannot be asked for. This holds for every component:

- Whatever an example shows side by side (tones, sizes, variants, shapes, states) carries the
  value it is ordered by: wrap each one in `<Named name="cta">…</Named>`, a helper the docs
  register globally. It draws the name in code type under its content. The Code tab leaves
  the wrapper out, so a reader copies only library markup; other attributes on it (`v-for`,
  `class`) stay, on a `<template>` or a `<div>`.
- The name is the exact value or option as written in code (`cta`, `sm`, `segmented`,
  `loading`, `disabled`), never a paraphrase. For a boolean option the name is the option.
  An option shown switched off is `<Named name="dots" off>`, which reads "dots off". `wide`
  lets the named thing take the full width (an alert, a bar, a row).
- A page shows every value of an option that changes the look, each named, in one card per
  option. The `looks` block does that for variant, size, shape and the boolean states. Read the component and its theme section
  for the real list; never invent a value.
- An example about behaviour names the options and parts it uses in its description, in
  inline code: the option, the event, the slot.
- A component made of parts a reader may want to address (header, footer, a slot, a sub
  component) names those parts in the stage example's description.

## Page structure

A component page is rebuilt when rendered. Title and the opening sentence stay on top. The
first `example` block under `## Examples` follows as the component itself, without its title
and with its description as a caption. Below it stand two tabs: "Examples" with the further
`example` blocks, and "API" with the import, any other text of that section, `## Notes` and
`## API`, whose heading is left out since the tab carries the name. Put the example that shows the component best first.

## Checking a page

Start the development server with `npm run docs:dev` in `docs` and open the page in light and dark.
The console stays free of errors, no example is empty, and every example works.
