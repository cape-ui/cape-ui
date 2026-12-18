import { htmlOfExample } from './htmlFlavour'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { FRAMEWORKS } from '../theme/frameworks.js'
import { readComponentApi, type ApiOption } from './api'
import { looksCards, parseLooks, type LooksCard } from './looks'
import { withoutCaptions } from './shownSource'

const docsRoot = fileURLToPath(new URL('../..', import.meta.url))
const libraryRoot = fileURLToPath(new URL('../../../src/vue/', import.meta.url))

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const CDN_FILES = [
   '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@cape-ui/cape-ui/dist/cape.css" />',
   '<script src="https://cdn.jsdelivr.net/npm/@cape-ui/cape-ui/dist/html/cape.js"></script>',
]

const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

/** The HTML way of a page's import: the two files and a tag per component it names; null when it names none. */
function htmlOfImport(source: string): string | null {
   const named = source.match(/import\s*\{([^}]*)\}\s*from\s*'@cape-ui\/cape-ui\/vue(?:\/\w+)?'/)?.[1] ?? ''
   const components = named.split(',').map((name) => name.trim()).filter((name) => /^[A-Z][a-z]/.test(name))

   return components.length ? [...CDN_FILES, '', ...components.map((name) => `<cape-${kebab(name)}></cape-${kebab(name)}>`)].join('\n') : null
}

function exampleBlock(md: any, highlight: (source: string, language: string) => string, info: string, body: string, hero: boolean): string {
   const file = info.replace(/^example\s+/, '').trim()
   const path = `${docsRoot}examples/${file}.vue`
   const htmlPath = `${docsRoot}examples/${file}.html`

   if (!existsSync(path)) {
      throw new Error(`Example not found: examples/${file}.vue`)
   }

   const [title = '', ...rest] = body.trim().split('\n')
   const description = rest.join(' ').trim()
   const html = existsSync(htmlPath) ? readFileSync(htmlPath, 'utf8').trim() : htmlOfExample(readFileSync(path, 'utf8'))
   const code = highlight(withoutCaptions(readFileSync(path, 'utf8').trim()), 'vue')

   return [
      `<DocExample file="${escapeHtml(file)}" title="${escapeHtml(title)}"${hero ? ' hero' : ''}>`,
      description ? `<template #description>${md.renderInline(description)}</template>` : '',
      `<template #vue>${code}</template>`,
      html ? `<template #html>${highlight(html, 'html')}</template>` : '',
      `</DocExample>\n`,
   ].join('')
}

function looksBlock(md: any, highlight: (source: string, language: string) => string, component: string, card: LooksCard, hero: boolean): string {
   const data = (value: unknown) => escapeHtml(JSON.stringify(value))

   return [
      `<DocExample anchor="${escapeHtml(`${component}-${card.title}`)}" title="${card.title}"${hero ? ' hero' : ''}>`,
      `<template #stage><DocLooks component="${escapeHtml(component)}" axis="${card.axis}" :values="${data(card.values)}" :usage="${data(card.usage)}" :config="${data(card.config)}" /></template>`,
      card.note ? `<template #description>${md.renderInline(card.note)}</template>` : '',
      `<template #vue>${highlight(card.code, 'vue')}</template>`,
      `<template #html>${highlight(card.html, 'html')}</template>`,
      `</DocExample>\n`,
   ].join('')
}

interface Naming {
   name: string
   hint?: string
}

const code = (text: string) => (text === '' ? '' : `<code>${plain(text)}</code>`)

// Vue reads the page as a template, so braces in a text must not look like one of its expressions.
const plain = (text: string) => escapeHtml(text).replace(/\{\{/g, '&#123;&#123;')

/** What each framework calls an entry, as one name where they agree. */
function named(frameworks: typeof FRAMEWORKS, naming: (framework: (typeof FRAMEWORKS)[number]) => Naming): string {
   const names = Object.fromEntries(frameworks.map((framework) => [framework.value, naming(framework)]))
   const [first, ...others] = Object.values(names)

   return !first.hint && others.every((other) => other.name === first.name && !other.hint) ? code(first.name) : `<DocName :names="${escapeHtml(JSON.stringify(names))}" />`
}

/** Two entries may carry the same name in a framework; the first then stands for both there. */
function rowOf(frameworks: typeof FRAMEWORKS, cells: string, isTaken: (framework: (typeof FRAMEWORKS)[number]) => boolean): string {
   const shown = frameworks.filter((framework) => !isTaken(framework)).map((framework) => framework.value)

   return shown.length === frameworks.length ? `<tr>${cells}</tr>` : `<DocFor as="tr" :frameworks="${escapeHtml(JSON.stringify(shown))}">${cells}</DocFor>`
}

function apiTable(heading: string, columns: string[], rows: string[]): string {
   if (rows.length === 0) {
      return ''
   }

   return `<h3>${heading}</h3><div class="doc-api__scroll"><table><thead><tr>${columns.map((column) => `<th>${column}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
}

function apiTables(md: any, file: string, frameworks: typeof FRAMEWORKS): string {
   const api = readComponentApi(`${libraryRoot}${file}.vue`)
   const inText = (option: ApiOption) => named(frameworks, (framework) => ({ name: framework.names.option(option, api).name }))
   const cells = (parts: string[]) => parts.map((part) => `<td>${part}</td>`).join('')

   // An option named inside a text is spelled as in the table beside it.
   const described = (description: string) =>
      md
         .renderInline(description)
         .replace(/\{\{/g, '&#123;&#123;')
         .replace(/<code>(\w+)<\/code>/g, (text: string, name: string) => {
            const option = api.props.find((prop) => prop.name === name)

            return option ? inText(option) : text
         })

   return [
      apiTable('Options', ['Name', 'Type', 'Default', 'Description'], api.props.map((option) => `<tr>${cells([
         named(frameworks, (framework) => framework.names[option.bound ? 'bound' : 'option'](option, api)) + (option.required ? ' <span class="doc-api__required">required</span>' : ''),
         code(option.type),
         code(option.fallback),
         described(option.description),
      ])}</tr>`)),
      apiTable('Events', ['Name', 'Description'], api.events.map((event, at) => rowOf(
         frameworks,
         cells([named(frameworks, (framework) => framework.names.event(event, api)), described(event.description)]),
         (framework) => api.events.slice(0, at).some((earlier) => framework.names.event(earlier, api).name === framework.names.event(event, api).name),
      ))),
      apiTable('Slots', ['Name', 'Hands over', 'Description'], api.slots.map((slot) => `<tr>${cells([
         named(frameworks, (framework) => framework.names.slot(slot, api)),
         slot.props.map(code).join(' '),
         described(slot.description),
      ])}</tr>`)),
   ].join('')
}

/** The tables of one component, once for all frameworks that share them. */
function componentApi(md: any, component: string): string {
   const sources = new Map<string | null, typeof FRAMEWORKS>()

   for (const framework of FRAMEWORKS) {
      const own = (framework.components as Record<string, string | null>)[component]
      const source = own === undefined ? component : own

      sources.set(source, [...(sources.get(source) ?? []), framework])
   }

   return [...sources]
      .map(([source, frameworks]) => {
         const tables = source === null ? `<p>Not available for ${frameworks.map((framework) => framework.label).join(', ')}.</p>` : apiTables(md, source, frameworks)

         return sources.size === 1 ? tables : `<DocFor :frameworks="${escapeHtml(JSON.stringify(frameworks.map((framework) => framework.value)))}">${tables}</DocFor>`
      })
      .join('')
}

function apiBlock(md: any, body: string): string {
   const components = body.split('\n').map((line) => line.trim()).filter(Boolean)
   const parts = components.map((component) => (components.length > 1 ? `<h3 class="doc-api__component">${component.split('/').at(-1)}</h3>` : '') + componentApi(md, component))

   return `<DocApi>${parts.join('')}</DocApi>\n`
}

const isLooks = (token: any) => token.type === 'fence' && token.info.trim().startsWith('looks ')

const isExample = (token: any) => token.type === 'fence' && (token.info.trim().startsWith('example ') || isLooks(token))

const isHeading = (tokens: any[], index: number, title?: string) =>
   tokens[index]?.type === 'heading_open' && tokens[index].tag === 'h2' && (title === undefined || tokens[index + 1]?.content.trim() === title)

/**
 * A component page shows before it explains: the first example under "Examples" stands on
 * top as the component itself, the further ones become the first tab, and the import with
 * every other section moves into the "API" tab, without its own "API" heading.
 */
/** A `looks` block stands for one card per axis; each becomes a token of its own, so the first can be the stage. */
function cardTokens(state: any, token: any): any[] {
   const looks = parseLooks(token.info.trim(), token.content)

   return looksCards(looks).map((card) => {
      const part = new state.Token('fence', 'code', 0)

      part.info = token.info
      part.content = token.content
      part.meta = { looks: { component: looks.component, card } }

      return part
   })
}

function componentTabs(state: any): void {
   const tokens: any[] = state.tokens
   const start = tokens.findIndex((_, index) => isHeading(tokens, index, 'Examples'))

   if (start === -1) {
      return
   }

   const afterHeading = start + 3
   const next = tokens.findIndex((_, index) => index >= afterHeading && isHeading(tokens, index))
   const end = next === -1 ? tokens.length : next

   const head = tokens.slice(0, start)
   const examples = tokens.slice(afterHeading, end).flatMap((token) => (isLooks(token) ? cardTokens(state, token) : [token]))
   const html = (content: string) => {
      const token = new state.Token('html_block', '', 0)
      token.content = content

      return token
   }

   const apiHeading = tokens.findIndex((_, index) => index >= end && isHeading(tokens, index, 'API'))
   // The tab is named API already; its heading would repeat the name.
   const rest = apiHeading === -1 ? tokens.slice(end) : [...tokens.slice(end, apiHeading), html('<div id="api"></div>\n'), ...tokens.slice(apiHeading + 3)]
   const imports = head.filter((token) => token.type === 'fence')

   imports.forEach((token) => {
      token.meta = { ...(token.meta ?? {}), importLine: true }
   })
   const stage = examples.find(isExample)

   const further = examples.filter((token) => isExample(token) && token !== stage)

   if (stage) {
      stage.meta = { ...(stage.meta ?? {}), hero: true }
   }

   state.tokens = [
      ...head.filter((token) => token.type !== 'fence'),
      ...(stage ? [stage] : []),
      html(`<DocTabs${further.length ? '' : ' code-only'}>\n<template #examples>\n`),
      ...further,
      html('</template>\n<template #code>\n'),
      ...imports,
      ...examples.filter((token) => !isExample(token)),
      ...rest,
      html('</template>\n</DocTabs>\n'),
   ]
}

export function libraryDocs(md: any): void {
   md.core.ruler.push('component_tabs', (state: any) => {
      if (/(^|\/)components\/(?!index\.md$)[^/]+\.md$/.test(state.env?.relativePath ?? state.env?.path ?? '')) {
         componentTabs(state)
      }
   })

   const fence = md.renderer.rules.fence

   const highlight = (source: string, language: string) => {
      const [token] = md.parse(`\`\`\`\`${language}\n${source}\n\`\`\`\``, {})

      return fence([token], 0, md.options, {}, md.renderer)
   }

   const flavourOf = (token: any): string | null => (token?.type === 'fence' ? (/\bflavour=([\w-]+)/.exec(token.info)?.[1] ?? null) : null)
   const languageOf = (token: any): string => token.info.trim().split(/[\s{]/)[0]

   const flavourTabs = (tokens: any[], index: number): string => {
      if (flavourOf(tokens[index - 1])) {
         return ''
      }

      const group: any[] = []

      for (let at = index; flavourOf(tokens[at]); at++) {
         group.push(tokens[at])
      }

      const languages = Object.fromEntries(group.map((token) => [flavourOf(token), languageOf(token)]))
      const parts = group.map((token) => `<template #${flavourOf(token)}>${highlight(token.content.trim(), languageOf(token))}</template>`)

      return `<DocCodeTabs :languages="${escapeHtml(JSON.stringify(languages))}">${parts.join('')}</DocCodeTabs>\n`
   }

   md.renderer.rules.fence = (tokens: any[], index: number, options: any, env: any, self: any) => {
      const token = tokens[index]
      const info = token.info.trim()

      if (flavourOf(token)) {
         return flavourTabs(tokens, index)
      }

      if (info.startsWith('looks ')) {
         const cards = token.meta?.looks ? [token.meta.looks.card] : looksCards(parseLooks(info, token.content))
         const component = info.replace(/^looks\s+/, '')

         return cards.map((card: LooksCard) => looksBlock(md, highlight, component, card, token.meta?.hero === true)).join('')
      }

      if (info.startsWith('example ')) {
         return exampleBlock(md, highlight, info, token.content, token.meta?.hero === true)
      }

      if (info === 'api') {
         return apiBlock(md, token.content)
      }

      const html = token.meta?.importLine ? htmlOfImport(token.content) : null

      if (html) {
         return `<DocCodeTabs :languages="{ vue: 'js', html: 'html' }"><template #vue>${highlight(token.content.trim(), 'js')}</template><template #html>${highlight(html, 'html')}</template></DocCodeTabs>\n`
      }

      const language = info.split(/[\s{]/)[0]

      return `<CodeBlock${language ? ` language="${escapeHtml(language)}"` : ''}>${fence(tokens, index, options, env, self)}</CodeBlock>
`
   }
}
