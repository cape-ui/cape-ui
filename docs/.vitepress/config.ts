import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type HeadConfig } from 'vitepress'
import { libraryDocs } from './markdown/plugin'
import { DESIGN_HEAD_SCRIPT } from './theme/design'
import { FRAMEWORKS } from './theme/frameworks.js'
import { componentNavigation } from './navigation'

const packageRoot = fileURLToPath(new URL('../..', import.meta.url))
const manifest = JSON.parse(readFileSync(`${packageRoot}package.json`, 'utf8'))

const repository = manifest.repository.url.replace(/^git\+|\.git$/g, '')

const libraryAliases = Object.entries(manifest.exports as Record<string, string>)
   .map(([subpath, target]) => ({
      name: subpath === '.' ? manifest.name : `${manifest.name}${subpath.slice(1)}`,
      target: `${packageRoot}${target.slice(2)}`,
   }))
   .sort((a, b) => b.name.length - a.name.length)
   .map(({ name, target }) => ({ find: new RegExp(`^${name}$`), replacement: target }))

export default defineConfig({
   markdown: {
      headers: { level: [2, 3] },
      config: libraryDocs,
   },

   vite: {
      plugins: [tailwindcss()],
      resolve: { dedupe: ['vue', '@tiptap/vue-3', '@tiptap/starter-kit', '@tiptap/pm'], alias: libraryAliases },
      server: { fs: { allow: ['..'] } },
   },

   title: 'Cape UI',
   description: 'Refined interfaces for elegant apps. A UI library with a framework-free core and Vue components, styled with Tailwind CSS 4.',
   base: '/cape-ui/',
   cleanUrls: true,
   scrollOffset: 80,
   lastUpdated: true,
   sitemap: { hostname: manifest.homepage },

   head: [
      ['link', { rel: 'icon', type: 'image/svg+xml', href: '/cape-ui/logo-small.svg' }],
      ['meta', { property: 'og:type', content: 'website' }],
      ['meta', { property: 'og:site_name', content: 'Cape UI' }],
      ['meta', { property: 'og:image', content: `${manifest.homepage}preview.png` }],
      ['meta', { property: 'og:image:width', content: '1200' }],
      ['meta', { property: 'og:image:height', content: '630' }],
      ['meta', { property: 'og:image:alt', content: 'Cape UI. Refined interfaces for elegant apps.' }],
      ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
      ['script', {}, DESIGN_HEAD_SCRIPT],
   ],

   transformHead: ({ page, title, description }) => [
      ...(page === '404.md' ? [] : [['link', { rel: 'canonical', href: `${manifest.homepage}${page.replace(/(index)?\.md$/, '')}` }] as HeadConfig]),
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
   ],

   themeConfig: {
      repository,
      version: manifest.version,

      nav: [
         { text: 'Guide', link: '/introduction' },
         { text: 'Components', link: '/components/' },
         { text: 'Blocks', link: '/blocks/' },
         { text: 'Theming', link: '/theming' },
      ],

      sidebar: [
         {
            text: 'Getting started',
            items: [
               { text: 'Introduction', link: '/introduction' },
               { text: 'Installation', link: '/installation' },
            ],
         },
         { text: 'Frameworks', items: FRAMEWORKS.flatMap((framework) => framework.guides) },
         { text: 'Components', items: [{ text: 'Overview', link: '/components/' }] },
         ...componentNavigation(),
         {
            text: 'Blocks',
            items: [
               { text: 'Overview', link: '/blocks/' },
               { text: 'Sign-in', link: '/blocks/sign-in' },
               { text: 'List view', link: '/blocks/list-view' },
               { text: 'Free view', link: '/blocks/free-view' },
               { text: 'Home', link: '/blocks/home' },
            ],
         },
         {
            text: 'Foundations',
            items: [
               { text: 'Framework-free core', link: '/core' },
               { text: 'Layout & Styling', link: '/styling' },
               { text: 'Theming', link: '/theming' },
               { text: 'Server contract: lists', link: '/contracts/datagrid' },
               { text: 'Server contract: search', link: '/contracts/search' },
               { text: 'Server contract: files', link: '/contracts/file-manager' },
               { text: 'Mail', link: '/mail' },
               { text: 'Laravel', link: '/laravel' },
            ],
         },
         {
            text: 'Reference',
            items: [
               { text: 'For AI agents', link: '/agents' },
               { text: 'Changelog', link: '/changelog' },
            ],
         },
      ],

      footer: {
         copyright: 'Copyright © 2026 Jonas Gnioui',
         links: [
            { text: 'GitHub', link: repository },
            { text: 'npm', link: `https://www.npmjs.com/package/${manifest.name}` },
            { text: 'Changelog', link: '/changelog' },
            { text: 'MIT License', link: `${repository}/blob/main/LICENSE.md` },
         ],
      },

      search: {
         provider: 'local',
      },

      outline: [2, 3],
   },
})
