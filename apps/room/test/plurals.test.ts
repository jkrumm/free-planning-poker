/**
 * Every plural message, in all six languages, as the app compiles it: it carries each category the language's rules
 * report (Lingui would silently take `other` for a missing one) and formats with 0, 1, 2, 5 and 21.
 */
import { LANGUAGE_CODES } from '@fpp/i18n'
import { setupI18n } from '@lingui/core'
import { expect, test } from 'bun:test'
import { readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { Message, Messages } from './ui/pseudo.ts'

const LOCALES = resolve(import.meta.dirname, '../../../packages/i18n/locales')
const COUNTS = [0, 1, 2, 5, 21]

const messagesOf = async (language: string): Promise<Messages> => {
  const loaded = await Promise.all(
    readdirSync(LOCALES).map(
      (feature) =>
        import(join(LOCALES, feature, `${language}.po`)) as Promise<{ messages: Messages }>,
    ),
  )
  return Object.assign({}, ...loaded.map((catalogue) => catalogue.messages)) as Messages
}

type Plural = { readonly name: string; readonly branches: Readonly<Record<string, Message>> }

/** The plurals of a message and the names of every value it prints. */
function read(message: Message): { plurals: Plural[]; names: string[] } {
  const found = { plurals: [] as Plural[], names: [] as string[] }
  if (typeof message === 'string') return found
  for (const token of message) {
    if (typeof token === 'string') continue
    const [name, type, options] = token
    found.names.push(name)
    if (type !== 'plural') continue
    const branches = options as Record<string, Message>
    found.plurals.push({ name, branches })
    for (const branch of Object.values(branches)) {
      const inner = read(branch)
      found.plurals.push(...inner.plurals)
      found.names.push(...inner.names)
    }
  }
  return found
}

const english = await messagesOf('en')
const PLURAL_IDS = Object.keys(english).filter((id) => read(english[id]!).plurals.length > 0)

test.each(LANGUAGE_CODES)('%s formats every plural message', async (language) => {
  const messages = await messagesOf(language)
  const i18n = setupI18n({ locale: language, messages: { [language]: messages } })
  const categories = new Intl.PluralRules(language).resolvedOptions().pluralCategories
  expect(PLURAL_IDS.length).toBeGreaterThan(20)
  for (const id of PLURAL_IDS) {
    const { plurals, names } = read(messages[id]!)
    expect({ id, plurals: plurals.length }).toEqual({ id, plurals: 1 })
    const plural = plurals[0]!
    expect({ id, missing: categories.filter((one) => !(one in plural.branches)) }).toEqual({
      id,
      missing: [],
    })
    for (const count of COUNTS) {
      const values = Object.fromEntries(names.map((name) => [name, `<${name}>`]))
      const text = i18n._(id, { ...values, [plural.name]: count })
      expect(text).not.toBe(id)
      expect(text).not.toMatch(/[{}#]/)
    }
  }
})
