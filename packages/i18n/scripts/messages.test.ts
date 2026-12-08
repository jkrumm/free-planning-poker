import { expect, test } from 'bun:test'
import { literalAttributes, parsePo, untranslated, withoutStamp } from './messages.ts'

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
