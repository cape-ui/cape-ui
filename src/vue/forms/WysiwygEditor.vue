<script setup>
import { watch } from 'vue';
import { useEditor, EditorContent } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import IconButton from '../actions/IconButton.vue';
import Icon from '../icons/Icon.vue';
import { useTranslator } from '../context/translator.js';

const props = defineProps({
    /** The content as HTML. An emptied editor gives an empty string. */
    modelValue: { type: String, default: '' },
    /** TipTap extensions the field needs beyond the starter kit — a mark, a node, a keymap. */
    extensions: { type: Array, default: () => [] },
});
const emit = defineEmits([
    /** The content as HTML, an empty string once the editor is emptied. */
    'update:modelValue',
]);

const editor = useEditor({
    content: props.modelValue,
    extensions: [StarterKit, ...props.extensions],
    editorProps: {
        attributes: {
            class: 'min-h-[8rem] px-3 py-2 text-sm focus:outline-none',
        },
    },
    onUpdate: ({ editor }) => {
        const html = editor.getHTML();
        emit('update:modelValue', html === '<p></p>' ? '' : html);
    },
});

watch(
    () => props.modelValue,
    (value) => {
        if (editor.value && value !== editor.value.getHTML()) {
            editor.value.commands.setContent(value || '', false);
        }
    },
);

const { t } = useTranslator();

const TOOLS = [
    { key: 'bold', label: 'Bold', icon: 'cape:solid:bold', run: (e) => e.chain().focus().toggleBold().run() },
    { key: 'italic', label: 'Italic', icon: 'cape:solid:italic', run: (e) => e.chain().focus().toggleItalic().run() },
    { key: 'strike', label: 'Strikethrough', icon: 'cape:solid:strikethrough', run: (e) => e.chain().focus().toggleStrike().run() },
    { key: 'bulletList', label: 'Bullet list', icon: 'cape:solid:list-bullet', run: (e) => e.chain().focus().toggleBulletList().run() },
    { key: 'orderedList', label: 'Numbered list', icon: 'cape:solid:list-numbered', run: (e) => e.chain().focus().toggleOrderedList().run() },
];
</script>

<template>
    <div class="cape-wysiwyg wysiwyg overflow-hidden rounded-cape-menu ring-1 ring-cape-neutral-300 focus-within:ring-2 focus-within:ring-cape-primary-500 dark:ring-cape-neutral-600">
        <div v-if="editor" class="cape-wysiwyg__toolbar flex flex-wrap items-center gap-0.5 border-b border-cape-neutral-200 bg-cape-neutral-50 px-2 py-1.5 dark:border-white/10 dark:bg-cape-neutral-800">
            <IconButton
                v-for="tool in TOOLS"
                :key="tool.key"
                class="cape-wysiwyg__tool"
                size="sm"
                :variant="editor.isActive(tool.key) ? 'active' : 'quiet'"
                :label="t(tool.label)"
                :aria-pressed="editor.isActive(tool.key)"
                :data-state="editor.isActive(tool.key) ? 'active' : undefined"
                @click="tool.run(editor)"
            >
                <Icon :name="tool.icon" />
            </IconButton>

            <!-- Buttons of your own at the end of the toolbar; `editor` is the TipTap editor to run commands on. -->
            <slot name="tools" :editor="editor" />
        </div>
        <EditorContent :editor="editor" class="cape-wysiwyg__content bg-white text-sm text-cape-neutral-900 dark:bg-cape-neutral-900 dark:text-cape-neutral-100" />
    </div>
</template>

<style scoped>
.wysiwyg :deep(.ProseMirror p) {
    margin: 0.25rem 0;
}
.wysiwyg :deep(.ProseMirror ul) {
    list-style: disc;
    padding-left: 1.25rem;
    margin: 0.25rem 0;
}
.wysiwyg :deep(.ProseMirror ol) {
    list-style: decimal;
    padding-left: 1.25rem;
    margin: 0.25rem 0;
}
.wysiwyg :deep(.ProseMirror strong) {
    font-weight: 700;
}
.wysiwyg :deep(.ProseMirror em) {
    font-style: italic;
}
.wysiwyg :deep(.ProseMirror s) {
    text-decoration: line-through;
}
.wysiwyg :deep(.ProseMirror h1) {
    font-size: 1.25rem;
    font-weight: 700;
    margin: 0.4rem 0;
}
.wysiwyg :deep(.ProseMirror h2) {
    font-size: 1.1rem;
    font-weight: 700;
    margin: 0.4rem 0;
}
</style>
