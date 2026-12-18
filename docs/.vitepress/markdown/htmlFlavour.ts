import { withoutCaptions } from './shownSource'

const INDENT = '    '

const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

function isPlainMarkup(source: string): boolean {
   const script = /<script setup>([\s\S]*?)<\/script>/.exec(source)?.[1] ?? ''
   const ownCode = script.replace(/import\s+(\{[^}]*\}|\w+)\s+from\s+'[^']+';?/g, '').trim()
   const template = source.slice(source.indexOf('<template>'))

   return ownCode === '' && !/\bv-[a-z]|\{\{|@[a-z]|#[a-zA-Z-]+="/.test(template)
}

function literal(expression: string): unknown {
   if (!/^[\s\d\w'",.:[\]{}\-+/#%()]*$/.test(expression) || /[a-zA-Z_$][\w$]*\s*\(/.test(expression)) {
      throw new Error('not a literal')
   }

   return new Function(`return (${expression})`)()
}

function attribute(name: string, expression: string): string {
   const value = literal(expression)

   if (value === true) {
      return ` ${name}`
   }

   return typeof value === 'object' && value !== null ? ` ${name}='${JSON.stringify(value)}'` : ` ${name}="${String(value)}"`
}

function templateOf(source: string): string {
   const lines = source.slice(source.indexOf('<template>') + '<template>'.length, source.lastIndexOf('</template>')).split('\n')

   return lines.map((line) => (line.startsWith(INDENT) ? line.slice(INDENT.length) : line)).join('\n').trim()
}

/**
 * The same example written with the HTML elements, for an example that is markup alone. Anything
 * with state or logic of its own returns null and needs an `.html` file written by hand.
 */
export function htmlOfExample(source: string): string | null {
   if (!isPlainMarkup(source)) {
      return null
   }

   try {
      return templateOf(withoutCaptions(source))
         .replace(/<(\/?)([A-Z][A-Za-z0-9]*)/g, (_, slash, name) => `<${slash}cape-${kebab(name)}`)
         .replace(/\s:([a-z][a-z0-9-]*)="([^"]*)"/g, (_, name, expression) => attribute(name, expression))
         .replace(/<template #([a-zA-Z-]+)>/g, '<template slot="$1">')
         .replace(/<(cape-[a-z0-9-]+)((?:[^>"']|"[^"]*"|'[^']*')*?)\s*\/>/g, '<$1$2></$1>')
   } catch {
      return null
   }
}
