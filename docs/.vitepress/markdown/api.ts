import { readFileSync } from 'node:fs'
import { babelParse, parse } from 'vue/compiler-sfc'

export interface ApiOption {
   name: string
   /** The component reports a new value of it, so the caller can bind it both ways. */
   bound: boolean
   type: string
   fallback: string
   required: boolean
   description: string
}

export interface ApiEntry {
   name: string
   description: string
}

export interface ApiSlot extends ApiEntry {
   props: string[]
   /** Drawn once per entry of a list, with that entry's own content. */
   perEntry: boolean
}

export interface ComponentApi {
   props: ApiOption[]
   events: ApiEntry[]
   slots: ApiSlot[]
}

function describe(node: any): { description: string; type: string | null } {
   const comment = (node.leadingComments ?? []).filter((entry: any) => entry.type === 'CommentBlock').at(-1)

   if (!comment) {
      return { description: '', type: null }
   }

   const text = comment.value
      .split('\n')
      .map((line: string) => line.replace(/^\s*\*+ ?/, ''))
      .join('\n')
      .trim()
   const typeTag = text.match(/@type\s+\{([\s\S]+)\}\s*$/)

   return {
      description: text.replace(/@type[\s\S]*$/, '').replace(/\s+/g, ' ').trim(),
      type: typeTag ? typeTag[1].replace(/\s+/g, ' ').trim() : null,
   }
}

const PLAIN_TYPES = { String: 'string', Number: 'number', Boolean: 'boolean', Object: 'object', Array: 'array', Function: 'function' }

/** A type in the words every language of the web shares, whatever the component says it in. */
export function plainType(type: string): string {
   return type
      .replace(/^import\('vue'\)\.PropType<([\s\S]+)>$/, '$1')
      .replace(/\bArray<(\{[\s\S]*\}|\w+)>/g, '$1[]')
      .replace(/\bArray<([^>]+)>/g, '($1)[]')
      .replace(/\b(String|Number|Boolean|Object|Array|Function)\b/g, (name) => PLAIN_TYPES[name as keyof typeof PLAIN_TYPES])
      .replace(/\s*\|\s*/g, ' | ')
}

/** A default as a value, not as the code that builds it; nothing where there is none to name. */
export function plainDefault(code: string): string {
   const value = code.replace(/^\(\)\s*=>\s*/, '').replace(/^\((\{[\s\S]*\})\)$/, '$1')

   // A constant of the component has no name outside of it; its description says what applies.
   return ['null', 'undefined', "''", '{}', '[]'].includes(value) || /^[A-Z_]+$/.test(value) ? '' : value
}

function typeName(node: any, source: string): string {
   if (!node) {
      return 'any'
   }

   if (node.type === 'ArrayExpression') {
      return node.elements.map((element: any) => typeName(element, source)).join(' | ')
   }

   return source.slice(node.start, node.end)
}

function readProp(property: any, source: string): Omit<ApiOption, 'bound'> {
   const name = property.key.name ?? property.key.value
   const documented = describe(property)
   const value = property.value

   if (value.type !== 'ObjectExpression') {
      return { name, type: plainType(documented.type ?? typeName(value, source)), fallback: '', required: false, description: documented.description }
   }

   const field = (key: string) => value.properties.find((entry: any) => entry.key && (entry.key.name ?? entry.key.value) === key)
   const fallback = field('default')
   const required = field('required')

   return {
      name,
      type: plainType(documented.type ?? typeName(field('type')?.value, source)),
      fallback: fallback ? plainDefault(source.slice(fallback.value.start, fallback.value.end).replace(/\s+/g, ' ')) : '',
      required: required?.value?.value === true,
      description: documented.description,
   }
}

function findCall(ast: any, callee: string): any | null {
   let found: any = null

   const visit = (node: any) => {
      if (!node || typeof node !== 'object' || found) {
         return
      }

      if (node.type === 'CallExpression' && node.callee?.name === callee) {
         found = node

         return
      }

      for (const key of Object.keys(node)) {
         if (key === 'leadingComments' || key === 'trailingComments' || key === 'loc') {
            continue
         }

         const child = node[key]

         if (Array.isArray(child)) {
            child.forEach(visit)
         } else if (child && typeof child.type === 'string') {
            visit(child)
         }
      }
   }

   visit(ast)

   return found
}

const camel = (name: string) => name.replace(/-([a-z0-9])/g, (_, letter) => letter.toUpperCase())

/** The names of the slots that stand inside a loop, so their content differs from entry to entry. */
function repeatedSlots(ast: any): Set<string> {
   const names = new Set<string>()

   const visit = (node: any, looped: boolean) => {
      const inLoop = looped || (node.props ?? []).some((prop: any) => prop.name === 'for')

      if (node.tag === 'slot' && inLoop) {
         names.add((node.props ?? []).find((prop: any) => prop.type === 6 && prop.name === 'name')?.value?.content ?? 'default')
      }

      ;(node.children ?? []).forEach((child: any) => visit(child, inLoop))
   }

   if (ast) {
      visit(ast, false)
   }

   return names
}

/** A slot is described by an HTML comment right before its first `<slot>`; what it hands out is read from the tag. */
function readSlots(template: string, repeated: Set<string>): ApiSlot[] {
   const slots = new Map<string, ApiSlot>()

   for (const match of template.matchAll(/(?:<!--((?:(?!-->)[\s\S])*)-->\s*)?<slot\b((?:[^>"']|"[^"]*"|'[^']*')*?)\/?>/g)) {
      const attributes = match[2]
      // A slot named from a variable hands on every slot the caller writes.
      const written = attributes.match(/(?:^|\s)name="([^"]+)"/)?.[1]
      const name = written ?? (/(?:^|\s)(?::|v-bind:)name=/.test(attributes) ? '*' : 'default')
      const known = slots.get(name)
      const props = [...attributes.matchAll(/(?:^|\s)(?::|v-bind:)([\w-]+)=/g)].map((bound) => camel(bound[1])).filter((prop) => prop !== 'name' || written)
      const description = (match[1] ?? '').replace(/\s+/g, ' ').trim()

      if (!known) {
         slots.set(name, { name, description, props, perEntry: repeated.has(name) })
      } else {
         known.description ||= description
         known.props = [...new Set([...known.props, ...props])]
      }
   }

   return [...slots.values()].sort((a, b) => (a.name === 'default' ? -1 : b.name === 'default' ? 1 : a.name.localeCompare(b.name)))
}

export function readComponentApi(file: string): ComponentApi {
   const { descriptor } = parse(readFileSync(file, 'utf8'))
   const script = descriptor.scriptSetup?.content ?? ''
   const ast = babelParse(script, { sourceType: 'module' })
   const props = findCall(ast.program, 'defineProps')?.arguments[0]
   const events = findCall(ast.program, 'defineEmits')?.arguments[0]
   const template = descriptor.template?.content ?? ''

   const told: string[] = events?.type === 'ArrayExpression' ? events.elements.map((element: any) => element.value) : []

   return {
      props:
         props?.type === 'ObjectExpression'
            ? props.properties
                 .filter((entry: any) => entry.type === 'ObjectProperty')
                 .map((entry: any) => readProp(entry, script))
                 .map((option: Omit<ApiOption, 'bound'>) => ({ ...option, bound: told.includes(`update:${option.name}`) }))
            : [],
      events: events?.type === 'ArrayExpression' ? events.elements.map((element: any) => ({ name: element.value, description: describe(element).description })) : [],
      slots: readSlots(template, repeatedSlots(descriptor.template?.ast)),
   }
}
