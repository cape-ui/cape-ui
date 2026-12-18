import { createContentLoader } from 'vitepress'

export interface SearchPage {
   url: string
   title: string
   area: string
   description: string
   headings: string[]
}

declare const data: SearchPage[]
export { data }

export default createContentLoader('**/*.md', {
   includeSrc: true,
   transform(pages): SearchPage[] {
      return pages
         .filter((page) => page.frontmatter.layout !== 'home' && page.frontmatter.search !== false)
         .map((page) => ({
            url: page.url,
            title: page.frontmatter.title ?? page.src?.match(/^#\s+(.+)$/m)?.[1] ?? page.url,
            area: page.url.startsWith('/components/') ? 'Components' : 'Guide',
            description: page.frontmatter.description ?? page.frontmatter.group ?? '',
            headings: [...(page.src ?? '').matchAll(/^#{2,3}\s+(.+)$/gm)].map((match) => match[1].replace(/`/g, '')),
         }))
   },
})
