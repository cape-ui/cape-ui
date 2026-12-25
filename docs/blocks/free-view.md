---
description: A screen with a free layout inside the application frame, to copy into a project.
---

# Free View

A view that is not a list: a settings page, a small dashboard, a form. A list has a shell to
fill; a free view decides its own layout, and that freedom is where views drift apart. This
block is the shape that keeps them together.

```text
node_modules/@cape-ui/cape-ui/src/blocks/vue/free-view/
└── FreeView.vue
```

## What to replace

| Placeholder | Becomes |
| --- | --- |
| the figures | what the view summarises; give a figure an `href` when there is something behind it |
| the three fields | your form |
| `weeklyGoal` | whatever a setting works out to, shown before it is saved |
| the wording | your own, through the translator |

## Props

| Prop | Default | Purpose |
| --- | --- | --- |
| `title` | required | The page title. |
| `description` | `''` | One sentence saying what the view answers. |
| `figures` | `[]` | `{ key, label, value, href? }`. |
| `values` | required | What the form starts from. |
| `errors` | `{}` | One sentence per field name, as the server reported it. |
| `busy` | `false` | Spins the save button while the caller waits. |

It emits `save` with the form's values. Sending them, and handing back `errors` or new
`values`, is the caller's.

## What the structure decides

- **It opens with data.** Everything the view needs at the start is handed to it; nothing
  spins on an empty page.
- **The width comes from `useViewWidth()`**, never from a `max-w-*` class on the root. A
  grouping card takes the full width; the form inside it is capped instead.
- **The save button waits for a change**, and `Ctrl+S` / `⌘S` saves.
- **A refused value is explained at its field**, through `FormField`'s `error`.
- **Figures carry tabular numerals**, and a figure that summarises something is a link to
  what it counts.
- **A setting shows what it works out to** where the effect is not obvious from the number.
