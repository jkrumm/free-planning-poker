/**
 * The pseudo-locale of the screenshot tests (docs/v9/ARCHITECTURE.md, Client), made from the compiled English catalogue
 * in the page: every message is accented, lengthened and put in brackets, so a clipped label shows and a literal that
 * no catalogue holds stands out as plain English. A message is padded to at least its German length and at least
 * 1.4 times its English one, in words of at most ten letters, as German compounds are. Lingui's own `pseudoLocale`
 * option is not used: it needs a sixth locale with a catalogue file per feature, and promises no length.
 */

/** A message as Lingui compiles it: a string, or literals and placeholders `[name, type?, options?]`. */
export type Message = string | Token[]
/** The shape of `@lingui/core`'s compiled token. */
type Token = string | [name: string, type?: string, options?: unknown]
export type Messages = Record<string, Message>

const ACCENTS: Readonly<Record<string, string>> = Object.fromEntries(
  Array.from('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ').map((letter, index) => [
    letter,
    Array.from('áƀçðéƒĝĥíĵķļɱñóƥǫŕšţúṽŵẋýžÁƁÇÐÉƑĜĤÍĴĶĻṀÑÓƤǪŔŠŢÚṼŴẊÝŽ')[index]!,
  ]),
)

export const GROWTH = 1.4
const WORD = 10

/** Rich-text tags (`<0>`) are markup, not text. */
const accent = (text: string): string =>
  text
    .split(/(<\/?\d+\/?>)/)
    .map((part) =>
      /^<\/?\d+\/?>$/.test(part)
        ? part
        : Array.from(part)
            .map((c) => ACCENTS[c] ?? c)
            .join(''),
    )
    .join('')

const branches = (options: unknown): readonly [string, unknown][] =>
  typeof options === 'object' && options !== null ? Object.entries(options) : []

const accentMessage = (message: Message): Message =>
  typeof message === 'string'
    ? accent(message)
    : message.map((token): Token => {
        if (typeof token === 'string') return accent(token)
        const [name, type, options] = token
        if (type === undefined) return token
        if (typeof options !== 'object' || options === null) return token
        return [
          name,
          type,
          Object.fromEntries(
            branches(options).map(([key, value]) => [
              key,
              key === 'offset' ? value : accentMessage(value as Message),
            ]),
          ),
        ]
      })

/** The letters a message prints around its values; a plural or select counts its longest branch. */
export function literalLength(message: Message): number {
  if (typeof message === 'string') return Array.from(message).length
  return message.reduce<number>((total, token) => {
    if (typeof token === 'string') return total + Array.from(token).length
    const lengths = branches(token[2])
      .filter(([key]) => key !== 'offset')
      .map(([, value]) => literalLength(value as Message))
    return total + Math.max(0, ...lengths)
  }, 0)
}

const padding = (length: number): string => {
  let text = ''
  while (text.length < length)
    text += ` ${'õ'.repeat(Math.min(WORD, length - text.length - 1) || 1)}`
  return text
}

export function pseudoMessages(english: Messages, german: Messages): Messages {
  return Object.fromEntries(
    Object.entries(english).map(([id, message]) => {
      const length = literalLength(message)
      const target = Math.max(literalLength(german[id] ?? ''), Math.ceil(length * GROWTH))
      const accented = accentMessage(message)
      // The brackets count: a message as long as its target already is not padded further.
      const pad = padding(Math.max(0, target - length - 2))
      return [
        id,
        ['[', ...(typeof accented === 'string' ? [accented] : accented), pad, ']'] as Message,
      ]
    }),
  )
}
