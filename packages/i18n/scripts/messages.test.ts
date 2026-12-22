import { expect, test } from 'bun:test'
import {
  languageOfStrings,
  literalAttributes,
  parsePo,
  ruledOut,
  untranslated,
  withoutStamp,
} from './messages.ts'

const PO = `msgid ""
msgstr ""
"POT-Creation-Date: 2026-11-22 17:31+0100\\n"
"Language: de\\n"

#: ../../apps/room/src/a.tsx
msgid "Reveal cards"
msgstr "Karten aufdecken"

msgid "Long "
"message"
msgstr ""
`

test('a PO file reads as its messages, the header left out and continuation lines joined', () => {
  expect(parsePo(PO)).toEqual([
    { id: 'Reveal cards', text: 'Karten aufdecken' },
    { id: 'Long message', text: '' },
  ])
  expect(untranslated(PO)).toEqual(['Long message'])
})

test('the creation stamp does not make two extractions differ', () => {
  expect(withoutStamp(PO)).not.toContain('POT-Creation-Date')
})

test('a literal in a visible attribute is found, an id or a message is not', () => {
  expect(literalAttributes('<input aria-label="Your name" placeholder=\'Name\' />')).toHaveLength(2)
  expect(literalAttributes('<p title="Hello" alt="x1">')).toHaveLength(2)
  expect(
    literalAttributes('<input aria-label={t`Your name`} data-testid="name" type="text" />'),
  ).toEqual([])
  expect(literalAttributes('<div title="" aria-label="123" />')).toEqual([])
})

test('a word the glossary rules out is found whole, in its own language only', () => {
  expect(ruledOut('en', 'Type the access code.')).toEqual(['access code'])
  expect(ruledOut('de', 'Schätze deine Storypoints.')).toEqual(['Storypoints'])
  expect(ruledOut('fr', 'Cette page. Réessaie.')).toEqual(['Réessaie'])
  expect(ruledOut('pt-BR', 'Este Aparelho e a equipe')).toEqual(['Aparelho', 'equipe'])
  expect(ruledOut('zh', '自动揭示每张卡牌')).toEqual(['揭示', '卡牌'])
  expect(ruledOut('fr', 'Réessayez avec votre équipe.')).toEqual([])
  expect(ruledOut('pt-BR', 'equipamento, aparelhagem')).toEqual([])
  expect(ruledOut('es', 'Storypoints y equipe')).toEqual([])
})

test('a site strings file is in the language its name ends with, English without one', () => {
  expect(languageOfStrings('strings.landing.pt-br.ts')).toBe('pt-BR')
  expect(languageOfStrings('strings.frame.zh.ts')).toBe('zh')
  expect(languageOfStrings('strings.pages.ts')).toBe('en')
  expect(languageOfStrings('strings.guide.en.ts')).toBe('en')
})
