---
title: ChatPrompt
group: Forms
description: The message field of a chat.
---

# ChatPrompt

The message field of a chat: it grows with its text and sends on Enter. Empty or blank text never sends, and a word still being composed with an input method does not either.

```js
import { ChatPrompt } from '@cape-ui/cape-ui/vue';
```

## Examples

```example chat-prompt/Parts
Parts
The slots around the text: `header` above, `leading` in front, the default slot at the end for the send button, `footer` below. `disabled` locks the field; `submit` fires on Enter.
```

```example chat-prompt/SupportChat
A conversation
`submit` fires on Enter; Shift+Enter adds a line. The default slot holds the send button beside the text.
```

```example chat-prompt/Composer
Context above, actions below
The `header` slot shows what the message is about, `footer` holds the actions. With `submit-on-enter` off, Enter adds a line and ⌘/Ctrl+Enter sends.
```

```example chat-prompt/QuickTask
A one-line capture
The `leading` slot takes a mark in front of the text; `max-rows` keeps a long entry from pushing the list away.
```

## Notes

`submit` carries no payload: read the text and empty it yourself. Escape takes the focus out of the field.

## API

```api
forms/ChatPrompt
```
