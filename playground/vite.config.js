import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

const packageRoot = fileURLToPath(new URL('..', import.meta.url));
const manifest = JSON.parse(readFileSync(`${packageRoot}package.json`, 'utf8'));

const alias = Object.entries(manifest.exports)
    .map(([subpath, target]) => ({
        name: subpath === '.' ? manifest.name : `${manifest.name}${subpath.slice(1)}`,
        target: `${packageRoot}${target.slice(2)}`,
    }))
    .sort((a, b) => b.name.length - a.name.length)
    .map(({ name, target }) => ({ find: new RegExp(`^${name}$`), replacement: target }));

export default defineConfig({
    base: './',
    plugins: [vue(), tailwindcss()],
    resolve: {
        dedupe: ['vue', '@heroicons/vue', '@tiptap/vue-3', '@tiptap/starter-kit', '@tiptap/pm'],
        alias,
    },
    build: {
        rollupOptions: {
            input: ['index.html', 'blocks.html', 'datagrid.html', 'elements.html', 'elements-blank.html', 'composables.html', 'filemanager.html', 'gallery.html', 'layout.html', 'search.html', 'shadow.html', 'theming.html'],
        },
    },
    server: {
        fs: { allow: ['..'] },
    },
});
