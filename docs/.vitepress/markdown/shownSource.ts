const CAPTION_TAG = /<Named\b([^>]*)>|<\/Named>/g
const CAPTION_ATTRIBUTE = /\s:?(?:name|off|wide)(?:=(?:"[^"]*"|'[^']*'))?(?=\s|$)/g
const INDENT = '    '

interface Wrapper {
   close: string
   dedent: boolean
}

function replacement(attributes: string): { open: string; close: string } {
   const kept = attributes.replace(CAPTION_ATTRIBUTE, '').trim()

   if (kept === '') {
      return { open: '', close: '' }
   }

   const tag = /(^|\s)v-for=/.test(kept) ? 'template' : 'div'

   return { open: `<${tag} ${kept}>`, close: `</${tag}>` }
}

function dedented(line: string, levels: number): string {
   let rest = line

   for (let level = 0; level < levels && rest.startsWith(INDENT); level++) {
      rest = rest.slice(INDENT.length)
   }

   return rest
}

export function withoutCaptions(source: string): string {
   const open: Wrapper[] = []
   const shown: string[] = []
   const levels = () => open.filter((wrapper) => wrapper.dedent).length

   for (const line of source.split('\n')) {
      const alone = line.trim()
      const opening = /^<Named\b([^>]*)>$/.exec(alone)

      if (opening && replacement(opening[1]).open === '') {
         open.push({ close: '', dedent: true })
         continue
      }

      if (alone === '</Named>' && open.at(-1)?.dedent) {
         open.pop()
         continue
      }

      shown.push(
         dedented(line, levels()).replace(CAPTION_TAG, (tag, attributes) => {
            if (tag === '</Named>') {
               return open.pop()?.close ?? ''
            }

            const wrapper = replacement(attributes)

            open.push({ close: wrapper.close, dedent: false })

            return wrapper.open
         }),
      )
   }

   return shown.join('\n')
}
