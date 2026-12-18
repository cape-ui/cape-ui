import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const componentsRoot = fileURLToPath(new URL('../components/', import.meta.url))

export const COMPONENT_GROUPS = [
   'Actions',
   'Forms',
   'Selects',
   'Dates',
   'Inline editing',
   'Overlays',
   'Display',
   'Layout',
   'Icons',
   'Data',
]

interface NavigationItem {
   text: string
   link: string
}

interface NavigationGroup {
   text: string
   items: NavigationItem[]
}

function frontmatter(source: string): Record<string, string> {
   const block = source.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? ''

   return Object.fromEntries(
      block
         .split('\n')
         .map((line) => line.match(/^(\w+):\s*(.*)$/))
         .filter((match): match is RegExpMatchArray => match !== null)
         .map((match) => [match[1], match[2].replace(/^['"]|['"]$/g, '')]),
   )
}

export function componentNavigation(): NavigationGroup[] {
   const pages = readdirSync(componentsRoot)
      .filter((file) => file.endsWith('.md') && file !== 'index.md')
      .map((file) => ({ slug: file.slice(0, -3), ...frontmatter(readFileSync(`${componentsRoot}${file}`, 'utf8')) }) as Record<string, string>)
      .filter((page) => page.group)

   return COMPONENT_GROUPS.map((group) => ({
      text: group,
      items: pages
         .filter((page) => page.group === group)
         .sort((a, b) => Number(a.order ?? 100) - Number(b.order ?? 100) || a.title.localeCompare(b.title))
         .map((page) => ({ text: page.title, link: `/components/${page.slug}` })),
   })).filter((group) => group.items.length > 0)
}
