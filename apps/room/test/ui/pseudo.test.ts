import { expect, test } from 'bun:test'
import { readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { literalLength, pseudoMessages, type Messages } from './pseudo.ts'

const LOCALES = resolve(import.meta.dirname, '../../../../packages/i18n/locales')

const messagesOf = async (language: string): Promise<Messages> => {
  const features = readdirSync(LOCALES)
  const loaded = await Promise.all(
    features.map(
      (feature) =>
        import(join(LOCALES, feature, `${language}.po`)) as Promise<{ messages: Messages }>,
    ),
  )
  return Object.assign({}, ...loaded.map((catalogue) => catalogue.messages)) as Messages
}

test('every pseudo message is bracketed and at least as long as its German and 1.4 times its English', async () => {
  const [english, german] = await Promise.all([messagesOf('en'), messagesOf('de')])
  const pseudo = pseudoMessages(english, german)
  expect(Object.keys(pseudo)).toEqual(Object.keys(english))
  expect(Object.keys(english).length).toBeGreaterThan(20)
  for (const [id, message] of Object.entries(pseudo)) {
    expect(message[0]).toBe('[')
    expect(message.at(-1)).toBe(']')
    expect(literalLength(message)).toBeGreaterThanOrEqual(literalLength(german[id]!))
    expect(literalLength(message)).toBeGreaterThanOrEqual(literalLength(english[id]!) * 1.4)
  }
})

test('placeholders, rich-text tags and plural branches survive; the text around them is accented', () => {
  const pseudo = pseudoMessages(
    {
      a: ['Remove <0>', ['name'], '</0>'],
      b: [['n', 'plural', { offset: 1, one: ['#', ' vote'], other: ['#', ' votes'] }]],
    },
    {},
  )
  expect(pseudo['a']!.slice(0, 4)).toEqual(['[', 'Ŕéɱóṽé <0>', ['name'], '</0>'])
  expect(pseudo['b']![1]).toEqual([
    'n',
    'plural',
    { offset: 1, one: ['#', ' ṽóţé'], other: ['#', ' ṽóţéš'] },
  ])
})

test('a word of the padding is never longer than ten letters', () => {
  const [, , padding] = pseudoMessages({ a: 'x' }, { a: 'y'.repeat(60) })['a'] as string[]
  expect(Math.max(...padding!.split(' ').map((word) => word.length))).toBeLessThanOrEqual(10)
  expect(padding!.length).toBeGreaterThanOrEqual(57)
})
