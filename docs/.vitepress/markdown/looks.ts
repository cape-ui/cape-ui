import { defaultTheme } from '../../../src/core/theme/theme.js'
import { USAGE } from '../../../src/core/usage/index.js'

export const AXES = ['variant', 'size', 'shape', 'option', 'state'] as const

export type Axis = (typeof AXES)[number]

const SHAPES = ['sharp', 'compact', 'rounded', 'pill']

const TITLES: Record<Axis, string> = { variant: 'Variants', size: 'Sizes', shape: 'Shapes', option: 'Options', state: 'States' }

const SHAPE_NOTE = '`shape` is `sharp`, `compact`, `rounded` or `pill`. Without it the component takes the [shape](../theming#shape) of the application or of the region it stands in.'

export interface Looks {
   component: string
   settings: Record<string, string>
}

export interface LooksCard {
   axis: Axis
   title: string
   note: string
   values: string[]
   usage: Record<string, string>
   code: string
   html: string
   config: Record<string, unknown>
}

/** The body of a `looks` block: one `key: value` per line. */
export function parseLooks(info: string, body: string): Looks {
   const settings: Record<string, string> = {}

   for (const line of body.split('\n')) {
      const at = line.indexOf(':')

      if (at > 0) {
         settings[line.slice(0, at).trim()] = line.slice(at + 1).trim()
      }
   }

   return { component: info.replace(/^looks\s+/, '').trim(), settings }
}

/** A list is written out (`sm, md`) or names a table of the theme (`button.sizes`), whose keys it then is. */
function listed(source: string | undefined): string[] {
   if (!source) {
      return []
   }

   if (!/^[A-Za-z]+\.[A-Za-z]+$/.test(source)) {
      return source.split(',').map((value) => value.trim()).filter(Boolean)
   }

   const [part, table] = source.split('.')
   const found = (defaultTheme as Record<string, Record<string, unknown>>)[part]?.[table]

   if (!found || typeof found !== 'object') {
      throw new Error(`looks: the theme has no table ${source}`)
   }

   return Object.keys(found)
}

const json = (source: string | undefined, fallback: unknown) => (source === undefined ? fallback : JSON.parse(source))

const kebab = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)

function attribute(name: string, value: unknown): string {
   if (value === true) {
      return kebab(name)
   }

   return typeof value === 'string' ? `${kebab(name)}="${value}"` : `:${kebab(name)}="${JSON.stringify(value).replace(/"/g, "'")}"`
}

function snippet(looks: Looks, config: Record<string, unknown>, own: Record<string, unknown>, model: string | null): string {
   const attributes = [
      ...(model ? [`v-model="${model}"`] : []),
      ...Object.entries(own).map(([name, value]) => attribute(name, value)),
      ...Object.entries(config.props as Record<string, unknown>).map(([name, value]) => attribute(name, value)),
   ].join(' ')
   const open = `<${looks.component}${attributes ? ` ${attributes}` : ''}`
   const inner = config.icon ? `<Icon name="${config.icon}" />` : (config.content as string)

   return inner ? `${open}>${inner}</${looks.component}>` : `${open} />`
}

const tagOf = (component: string) => `cape-${kebab(component).replace(/^-/, '')}`

function htmlAttribute(name: string, value: unknown): string {
   if (value === true) {
      return kebab(name)
   }

   return typeof value === 'string' || typeof value === 'number' ? `${kebab(name)}="${value}"` : `${kebab(name)}='${JSON.stringify(value)}'`
}

function htmlSnippet(looks: Looks, config: Record<string, unknown>, own: Record<string, unknown>, held: unknown): string {
   const attributes = [
      ...(held === undefined || held === null || held === '' ? [] : [htmlAttribute('value', held)]),
      ...Object.entries(own).map(([name, value]) => htmlAttribute(name, value)),
      ...Object.entries(config.props as Record<string, unknown>).map(([name, value]) => htmlAttribute(name, value)),
   ].join(' ')
   const tag = tagOf(looks.component)
   const inner = config.icon ? `<cape-icon name="${config.icon}"></cape-icon>` : (config.content as string)

   return `<${tag}${attributes ? ` ${attributes}` : ''}>${inner}</${tag}>`
}

/** The theme section a list names (`select.variants`), or the component's own (`dateTimeField`). */
function sectionOf(component: string, source: string | undefined): string {
   const named = source?.match(/^([A-Za-z]+)\.[A-Za-z]+$/)

   return named ? named[1] : component[0].toLowerCase() + component.slice(1)
}

/** One card per axis the block names, in the order every page keeps: variant, size, shape, option, state. */
export function looksCards(looks: Looks): LooksCard[] {
   const { settings } = looks
   const config = {
      props: json(settings.props, {}),
      shapeProps: json(settings['shape-props'], {}),
      content: settings.content ?? '',
      icon: settings.icon ?? '',
      class: settings.class ?? '',
      wide: settings.wide === 'true',
      model: json(settings.model, undefined),
      empty: json(settings.empty, undefined),
      options: json(settings.options, {}) as Record<string, Record<string, unknown>>,
      trigger: settings.trigger ?? '',
   }
   const hasModel = config.model !== undefined
   const values: Record<Axis, string[]> = {
      variant: listed(settings.variants),
      size: listed(settings.sizes),
      shape: settings.shape === 'off' ? [] : SHAPES,
      option: Object.keys(config.options),
      state: listed(settings.states),
   }
   const notes: Record<Axis, string> = {
      variant: settings['variant-note'] ?? '',
      size: settings['size-note'] ?? '',
      shape: SHAPE_NOTE,
      option: settings['option-note'] ?? '',
      state: settings['state-note'] ?? '',
   }

   return AXES.filter((axis) => values[axis].length > 0).map((axis) => {
      const lines = values[axis].flatMap((value) => {
         const own = { ...(axis === 'shape' ? config.shapeProps : {}), ...(config.trigger ? { open: true } : {}), ...(axis === 'option' ? config.options[value] : axis === 'state' ? { [value]: true } : { [axis]: value }) }
         const set = snippet(looks, config, own, hasModel ? 'value' : null)

         return axis === 'variant' && config.empty !== undefined ? [set, snippet(looks, config, own, 'empty')] : [set]
      })

      const htmlLines = values[axis].flatMap((value) => {
         const own = { ...(axis === 'shape' ? config.shapeProps : {}), ...(config.trigger ? { open: true } : {}), ...(axis === 'option' ? config.options[value] : axis === 'state' ? { [value]: true } : { [axis]: value }) }
         const set = htmlSnippet(looks, config, own, hasModel ? config.model : undefined)

         return axis === 'variant' && config.empty !== undefined ? [set, htmlSnippet(looks, config, own, config.empty)] : [set]
      })

      const usage = (USAGE as Record<string, Record<string, Record<string, string>>>)[sectionOf(looks.component, settings[`${axis}s`])]?.[axis] ?? {}

      return { axis, title: TITLES[axis], note: notes[axis], values: values[axis], usage, code: `<template>\n${lines.map((line) => `    ${line}`).join('\n')}\n</template>`, html: htmlLines.join('\n'), config }
   })
}
