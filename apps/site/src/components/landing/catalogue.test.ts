import { describe, expect, test } from 'bun:test'
import { landingMessages, MESSAGE_IDS, parsePo } from './catalogue.ts'

describe('the room catalogue the islands read', () => {
  test('holds every message the islands show, in English and German', () => {
    for (const language of ['en', 'de']) {
      const messages = landingMessages(language)
      for (const feature of Object.keys(MESSAGE_IDS) as (keyof typeof MESSAGE_IDS)[])
        for (const text of Object.values(messages[feature])) expect(text.length).toBeGreaterThan(0)
    }
  })

  test('English is the source text', () => {
    expect(landingMessages('en').app.reveal).toBe('Reveal cards')
    expect(landingMessages('de').app.reveal).not.toBe('Reveal cards')
  })
})

describe('parsePo', () => {
  test('reads ids, translations, escapes and continued lines; skips the header and empty ones', () => {
    const po = [
      'msgid ""',
      'msgstr ""',
      '"Language: en\\n"',
      '',
      '#: a.ts',
      'msgid "Say \\"hi\\""',
      'msgstr "Sag \\"hallo\\""',
      '',
      'msgid ""',
      '"long "',
      '"one"',
      'msgstr "lang"',
      '',
      'msgid "empty"',
      'msgstr ""',
    ].join('\n')
    expect([...parsePo(po)]).toEqual([
      ['Say "hi"', 'Sag "hallo"'],
      ['long one', 'lang'],
    ])
  })
})
