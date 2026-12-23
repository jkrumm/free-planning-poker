import { expect, test } from 'bun:test'
import { inlineMarkup } from './inline-markup.ts'

test('code, a link and strong become tags, and a site link goes to the page of the language when it exists', () => {
  expect(
    inlineMarkup('Run `docker compose up` and read [the page](/privacy)', 'de', 'production'),
  ).toBe('Run <code>docker compose up</code> and read <a href="/de/privacy">the page</a>')
  // Spanish has no privacy page of its own, so its link stays on the English one.
  expect(inlineMarkup('[the page](/privacy)', 'es', 'production')).toBe(
    '<a href="/privacy">the page</a>',
  )
  expect(inlineMarkup('A **bold** word', 'en', 'production')).toBe('A <strong>bold</strong> word')
})

test('a link keeps its fragment and an external or anchor link stays as it is', () => {
  expect(inlineMarkup('[x](#start) [y](https://example.com/a?b=1&c=2)', 'en', 'production')).toBe(
    '<a href="#start">x</a> <a href="https://example.com/a?b=1&amp;c=2">y</a>',
  )
})

test('every other character is escaped, a script included', () => {
  expect(inlineMarkup('a <script>alert("x")</script> & b', 'en', 'production')).toBe(
    'a &lt;script&gt;alert("x")&lt;/script&gt; &amp; b',
  )
  expect(inlineMarkup('`<b>`', 'en', 'production')).toBe('<code>&lt;b&gt;</code>')
})

test('a localhost address is a link too, for the self-hosting page', () => {
  expect(inlineMarkup('[x](http://localhost:7740/room)', 'en', 'production')).toBe(
    '<a href="http://localhost:7740/room">x</a>',
  )
})

test('a link to any other scheme throws', () => {
  expect(() => inlineMarkup('[x](javascript:alert(1))', 'en', 'production')).toThrow()
  expect(() => inlineMarkup('[x](http://example.com)', 'en', 'production')).toThrow()
  expect(() => inlineMarkup('[x](//example.com)', 'en', 'production')).toThrow()
})
