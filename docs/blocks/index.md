---
description: Whole screens built from Cape UI components, to copy into a project.
---

# Blocks

Blocks are layout presets built from Cape's components: a whole screen, or the whole of one
part of a screen. They are source files; the code of each block shows the frameworks it exists
for. They are not components. A block is not imported and not configured; it is
copied into the project and becomes the project's own code.

## Using a block

The block files ship inside the package without being exported:

```text
node_modules/@cape-ui/cape-ui/src/blocks/vue/
├── sign-in/
├── list-view/
├── free-view/
└── home/
```

Copy the folder into the project, rename it after the feature, and replace the placeholder
columns, fields and wording. The imports already point at `@cape-ui/cape-ui/vue`, so a copied block
runs as it is.

A block draws and collects. Talking to the server stays with the caller, or goes through the
request client the application gave Cape, so the same block works with any backend.

An AI agent finds the same list, with paths and purpose, in the [agent guide](/agents).

## Available blocks

| Block | For |
| --- | --- |
| [Sign-in](/blocks/sign-in) | a sign-in card: providers, email and password, authenticator or recovery code |
| [List view](/blocks/list-view) | any list of records: scopes, search, filters, sort, columns, saved views, cards on small screens |
| [Free view](/blocks/free-view) | any screen that is not a list: settings, a small dashboard, a form |
| [Home](/blocks/home) | the opening page of a product or documentation site: name, tagline, actions and feature cards |
