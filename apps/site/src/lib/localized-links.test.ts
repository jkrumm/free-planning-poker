import { describe, expect, test } from 'bun:test'
import { localizeLinks } from './localized-links.ts'

const english = '<h2 id="decks">Decks</h2><h2 id="spread">Spread</h2>'
const german = '<h2 id="karten">Karten</h2><h2 id="streuung">Streuung</h2>'
const pages: Record<string, string> = {
  'index.html': '',
  'de.html': '',
  'guide.html': english,
  'de/guide.html': german,
  'privacy.html': '<h2 id="who">Who</h2><section id="contact-form">',
  'de/privacy.html': '<h2 id="who">Wer</h2><section id="contact-form">',
  'vs/parabol.html': '',
}

const run = (html: string) => localizeLinks(html, 'de', (file) => pages[file])

describe('localizeLinks', () => {
  test('points a link at the page of its language where the build holds one', () => {
    expect(run('<a href="/">a</a> <a class="x" href="/guide?q=1">b</a>')).toBe(
      '<a href="/de">a</a> <a class="x" href="/de/guide?q=1">b</a>',
    )
  })

  test('keeps a page with no translation, the room, another origin and an in-page anchor', () => {
    const html =
      '<a href="/vs/parabol">a</a><a href="/room/new">b</a><a href="https://example.com/guide">c</a>' +
      '<a href="//example.com/guide">d</a><a href="#decks">e</a><link href="/guide">'
    expect(run(html)).toBe(html)
  })

  test('keeps the language switch, which names its language', () => {
    const html = '<a href="/guide" hreflang="en" lang="en">English</a>'
    expect(run(html)).toBe(html)
  })

  test("keeps a row of the header's language menu, which React writes as hrefLang", () => {
    const html = '<a lang="en" hrefLang="en" href="/guide">English</a>'
    expect(run(html)).toBe(html)
  })

  test("gives an English anchor the translated heading's id, by the heading's place", () => {
    expect(run('<a href="/guide#spread">a</a><a href="/de/guide#decks">b</a>')).toBe(
      '<a href="/de/guide#streuung">a</a><a href="/de/guide#karten">b</a>',
    )
  })

  test('keeps an anchor the translated page has, and one that neither page has', () => {
    expect(run('<a href="/privacy#contact-form">a</a><a href="/guide#nowhere">b</a>')).toBe(
      '<a href="/de/privacy#contact-form">a</a><a href="/de/guide#nowhere">b</a>',
    )
  })

  test('fails where the two pages have not the same headings', () => {
    const short: Record<string, string> = {
      ...pages,
      'de/guide.html': '<h2 id="karten">Karten</h2>',
    }
    expect(() =>
      localizeLinks('<a href="/guide#spread">a</a>', 'de', (file) => short[file]),
    ).toThrow('/de/guide#spread')
  })
})
