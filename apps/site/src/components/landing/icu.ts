/**
 * A message of the room's catalogue in the shape Lingui writes it: `{name}` for a value, and
 * `{count, plural, one {...} other {...}}` with `#` for the count, nested one level. The landing page's islands read the
 * room's messages as data (catalogue.ts), so this is the one place they become text. Pure: the locale arrives.
 */
import { createFormat } from 'basalt-ui'

export type MessageValues = Readonly<Record<string, string | number>>

/** The index of the brace that closes the one at `open`. */
function closing(text: string, open: number): number {
  let depth = 0
  for (let at = open; at < text.length; at += 1) {
    if (text[at] === '{') depth += 1
    if (text[at] === '}') depth -= 1
    if (depth === 0) return at
  }
  throw new Error(`an unclosed brace in a message: ${text}`)
}

/** The branches of a plural: `one {..} other {..}`, each key with its body. */
function branchesOf(text: string): Map<string, string> {
  const branches = new Map<string, string>()
  let at = 0
  while (at < text.length) {
    const open = text.indexOf('{', at)
    if (open === -1) break
    const close = closing(text, open)
    branches.set(text.slice(at, open).trim(), text.slice(open + 1, close))
    at = close + 1
  }
  return branches
}

const PLURAL = /^\s*(\w+)\s*,\s*plural\s*,([\s\S]*)$/

/** The text of `template` with `values` in it, in `locale`. A value the message names and `values` lacks is a bug. */
export function formatMessage(template: string, values: MessageValues, locale: string): string {
  const format = createFormat({ locale })
  const render = (text: string, count: number | null): string => {
    let out = ''
    let at = 0
    while (at < text.length) {
      const char = text[at]!
      if (char === '#' && count !== null) {
        out += format.number(count)
        at += 1
        continue
      }
      if (char !== '{') {
        out += char
        at += 1
        continue
      }
      const close = closing(text, at)
      const inner = text.slice(at + 1, close)
      at = close + 1
      const plural = PLURAL.exec(inner)
      if (plural === null) {
        const value = values[inner.trim()]
        if (value === undefined) throw new Error(`no value for {${inner}} in: ${template}`)
        out += typeof value === 'number' ? format.number(value) : value
        continue
      }
      const name = plural[1]!
      const n = values[name]
      if (typeof n !== 'number') throw new Error(`no count for {${name}} in: ${template}`)
      const branches = branchesOf(plural[2]!)
      const body = branches.get(`=${n}`) ?? branches.get(format.plural(n)) ?? branches.get('other')
      if (body === undefined) throw new Error(`no branch for ${n} in: ${template}`)
      out += render(body, n)
    }
    return out
  }
  return render(template, null)
}
