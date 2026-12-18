---
title: WysiwygEditor
group: Forms
description: A rich-text field built on TipTap.
---

# WysiwygEditor

A rich-text field with a small toolbar: bold, italic, strike-through and the two kinds of list. The labels of its buttons go through the translator. The value is HTML, and an empty document is the empty string.

```js
import { WysiwygEditor } from '@cape-ui/cape-ui/vue/wysiwyg';
```

## Examples

```example wysiwyg-editor/Description
A product description
The value is HTML. The hint counts the characters without the markup, and the save button waits for a change.
```

## Notes

A page [without a build](/installation#without-a-build) has the editor already. In an application with a build it has an entry of its own, so the rest of the library loads without TipTap. Install the two packages it imports, together with the ProseMirror bundle `@tiptap/vue-3` asks for as a peer:

```sh flavour=vue
npm install @tiptap/vue-3 @tiptap/starter-kit @tiptap/pm
```

```js flavour=html
// Only with a build, after installing @tiptap/vue-3, @tiptap/starter-kit and @tiptap/pm.
import { include } from '@cape-ui/cape-ui/elements';
import { WysiwygEditor } from '@cape-ui/cape-ui/vue/wysiwyg';

include({ WysiwygEditor });
```

The value is HTML written by the person typing. Sanitise it on the server before it is stored or shown to anyone else.

## Usage

The `tools` slot adds buttons of your own to the toolbar and receives the `editor` to run commands on. `extensions` takes TipTap extensions beyond the starter kit, which already brings bold, italic, strike-through, underline, links, lists and headings:

```vue flavour=vue
<script setup>
import { ref } from 'vue';
import { Icon, IconButton } from '@cape-ui/cape-ui/vue';
import { WysiwygEditor } from '@cape-ui/cape-ui/vue/wysiwyg';

const notes = ref('');
</script>

<template>
    <WysiwygEditor v-model="notes">
        <template #tools="{ editor }">
            <IconButton size="sm" label="Remove formatting" @click="editor.chain().focus().unsetAllMarks().clearNodes().run()">
                <Icon name="cape:solid:x-mark" />
            </IconButton>
        </template>
    </WysiwygEditor>
</template>
```

## API

```api
forms/WysiwygEditor
```
