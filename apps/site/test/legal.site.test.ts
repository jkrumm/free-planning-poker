import { BEFORE_SEND_GLOBAL, UMAMI_SCRIPT_SRC } from '@fpp/telemetry/umami-script'
import { describe, expect, test } from 'bun:test'
import { identity } from '../src/components/schema/identity.ts'
import { imprintBlock, ownerAddress, ownerEmail } from '../src/lib/owner.ts'
import { privacyFacts } from '../src/lib/privacy-facts.ts'
import standIn from './fixtures/owner.json'
import { v1ImprintSections } from './fixtures/v1-imprint.ts'
import {
  fieldOf,
  idsOf,
  listFiles,
  outputRoot,
  readText,
  realOutputs,
  sectionsOf,
  textOf,
  visibleText,
  withoutLanguageLinks,
  landingFile,
  linksPage,
  prefixOf,
} from './output.ts'
import { executableIn, isSearchScript } from './scripts.ts'

/** The text of /imprint's first two sections, as the page words them around the owner's values. */
function ownerSections(address: readonly string[], email: string) {
  const block = imprintBlock(address, email)
  const operated = [
    ...block.lines,
    block.email,
    'Free Planning Poker is a free, open-source, non-commercial project run by a private individual.',
    block.responsible,
  ]
  const opening = block.complete
    ? 'You can also use the contact form.'
    : 'Contact: through the contact form.'
  return {
    'Operated by': operated.filter(Boolean).join(' '),
    Contact: `${opening} It goes straight to my inbox. I read every message and respond to all genuine enquiries, including data-protection requests. Contact`,
  }
}

const mailtoLinks = (html: string) =>
  [...html.matchAll(/href="mailto:([^"]*)"/gi)].map((match) => match[1])

describe.each(['fixture-production', 'fixture-beta'] as const)(
  "the imprint with the owner's address and e-mail set, build %s",
  (output) => {
    test('prints name, address, e-mail link, the contact form and the responsible person', async () => {
      const html = await readText(outputRoot(output), 'imprint.html')
      const sections = new Map(sectionsOf(html))
      const expected = ownerSections(standIn.address, standIn.email)
      expect(sections.get('Operated by')).toBe(expected['Operated by'])
      expect(sections.get('Contact')).toBe(expected.Contact)
      expect(sections.get('Operated by')).toContain(
        'Verantwortlich für den Inhalt gemäß § 18 Abs. 1 MStV',
      )
      expect(mailtoLinks(html)).toEqual([standIn.email])
    })

    test('/privacy names them as the controller', async () => {
      const html = await readText(outputRoot(output), 'privacy.html')
      const controller = new Map(sectionsOf(html)).get('Who is responsible')
      for (const line of [...standIn.address, standIn.email]) expect(controller).toContain(line)
    })
  },
)

describe.each(realOutputs)('legal pages, build %s', (output) => {
  const root = outputRoot(output)

  test("/imprint opens with the § 5 DDG block and keeps v1's licence and donation words", async () => {
    const html = await readText(root, 'imprint.html')
    expect(html).toMatch(/<h1[^>]*>Imprint \(Impressum\)<\/h1>/)
    expect(visibleText(html)).toContain(
      'Imprint (Impressum) Angaben gemäß § 5 DDG und § 18 Abs. 1 MStV Operated by',
    )
    const sections = new Map(sectionsOf(html))
    const expected = ownerSections(ownerAddress, ownerEmail)
    expect(sections.get('Operated by')).toBe(expected['Operated by'])
    expect(sections.get('Contact')).toBe(expected.Contact)
    for (const { heading, text } of v1ImprintSections) expect(sections.get(heading)).toBe(text)
    expect([...sections.keys()]).toEqual([
      'Operated by',
      'Contact',
      'Privacy',
      'Project License',
      'Donations',
    ])
    expect(sections.get('Privacy')).toBe(
      'What Free Planning Poker stores and measures, and for how long, is described on the privacy page.',
    )
  })

  test('the legal pages take the article frame: its h1 size at 64 rem and up', async () => {
    for (const page of ['imprint.html', 'privacy.html']) {
      const html = await readText(root, page)
      expect(html).toMatch(/<h1 class="[^"]*@\[64rem\]:text-headline[^"]*"/)
      expect(html).toContain('<main class="@container')
    }
  })

  test("/imprint publishes no e-mail address but the owner's own", async () => {
    const html = await readText(root, 'imprint.html')
    expect(mailtoLinks(html)).toEqual(ownerEmail ? [ownerEmail] : [])
    expect(visibleText(html).match(/[^\s@]+@[^\s@]+\.[a-z]{2,}/gi) ?? []).toEqual(
      ownerEmail ? [ownerEmail] : [],
    )
    expect(html).toContain('<a href="/privacy">privacy page</a>')
  })

  test('/privacy states every figure of its facts, and the ruling', async () => {
    const html = await readText(root, 'privacy.html')
    const text = textOf(html)
    for (const fact of Object.values(privacyFacts)) expect(text).toContain(fact.words)
    for (const part of [
      '/api/u',
      '/room/:slug',
      'fpp:v9:',
      'basalt:scheme',
      'umami.disabled',
      'we do not set a cookie',
      'No data protection officer is appointed',
      'Art. 6(1)(f)',
      'You are not obliged to give us any data',
      'no automated decision-making',
    ])
      expect(text).toContain(part)
    expect(text).toContain('Why there is no banner.')
    expect(html).toContain('href="/imprint"')
    expect(html).toContain('href="/contact"')
  })

  // Words a privacy page cannot back (docs/v9/research/r30-imprint-privacy-2026.md, section 6): a legal guarantee,
  // and claims that server logs and a device id make untrue.
  test('/privacy makes none of the claims to avoid', async () => {
    const html = await readText(root, 'privacy.html')
    const banned = /GDPR[- ]compliant|DSGVO-konform|no personal data|\banonymous\b|no cookies?\b/gi
    expect(html.match(banned) ?? []).toEqual([])
  })

  test("/privacy names the controller and, where set, the owner's address and e-mail", async () => {
    const html = await readText(root, 'privacy.html')
    const controller = new Map(sectionsOf(html)).get('Who is responsible')
    expect(controller).toContain(identity.author)
    for (const line of [...ownerAddress, ownerEmail]) expect(controller).toContain(line)
    expect(html).toContain('href="/imprint"')
  })

  test("the contact form's fields carry v1's limits as HTML attributes", async () => {
    const html = await readText(root, 'contact.html')
    const form = /<form\b[^>]*>/.exec(html)?.[0]
    expect(form).toContain('method="post"')
    expect(form).toContain('action="/api/contact"')
    expect(fieldOf(html, 'name')).toMatchObject({ type: 'text', maxlength: '50' })
    expect(fieldOf(html, 'name')).not.toHaveProperty('required')
    expect(fieldOf(html, 'email')).toMatchObject({ type: 'email', maxlength: '70' })
    expect(fieldOf(html, 'email')).toHaveProperty('required')
    expect(fieldOf(html, 'subject')).toMatchObject({
      type: 'text',
      minlength: '3',
      maxlength: '100',
    })
    expect(fieldOf(html, 'subject')).toHaveProperty('required')
    expect(fieldOf(html, 'message')).toMatchObject({ maxlength: '800' })
    expect(fieldOf(html, 'message')).not.toHaveProperty('required')
  })

  test('the footer of every page links /privacy, /imprint and /contact', async () => {
    const pages = (await listFiles(root)).filter((file) => file.endsWith('.html'))
    expect(pages.length).toBeGreaterThan(0)
    const missing: string[] = []
    for (const page of pages) {
      const footer = /<footer[\s\S]*<\/footer>/.exec(await readText(root, page))?.[0] ?? ''
      // A page under a language prefix links a legal page in its language where the build has one (de/contact.html).
      for (const href of ['/privacy', '/imprint', '/contact']) {
        if (!linksPage(footer, href, page, pages)) missing.push(`${page}: ${href}`)
      }
    }
    expect(missing).toEqual([])
  })

  // JSON-LD blocks are data, not scripts (scripts.ts), so a page with structured data still has none.
  test('only the contact, statistics, landing and article pages and how it is built carry a script of their own', async () => {
    const withScript: string[] = []
    const withArticleScript: string[] = []
    const articles: string[] = []
    for (const page of (await listFiles(root)).filter((file) => file.endsWith('.html'))) {
      // Umami's two tags are on every page of a build that has a website id (umami.site.test.ts), and no page's own script.
      const html = await readText(root, page)
      if (html.includes('data-page-type=')) articles.push(page)
      const own = executableIn(page, html).filter(
        (found) =>
          !found.includes(BEFORE_SEND_GLOBAL) &&
          !found.includes(UMAMI_SCRIPT_SRC) &&
          // basalt-ui's theme boot and head script are on every page (look.site.test.ts).
          !found.includes('data-theme') &&
          !found.includes('basalt:scheme') &&
          // A translated page carries its language into the room (src/scripts/room-language.ts).
          !(prefixOf(page) !== undefined && found.includes('/_astro/room-language.')) &&
          // The header search's script, on every page but the landing pages (search.site.test.ts).
          !(!landingFile.test(page) && isSearchScript(found)),
      )
      // An article's one script counts article_cta (src/scripts/article-cta.ts), and every other page carries the
      // error listeners' (src/scripts/error-capture.ts).
      const rest = own.filter(
        (found) => !/\/_astro\/(?:article-frame|chapters|error-capture)\.astro_/.test(found),
      )
      if (own.some((found) => /\/_astro\/(?:article-frame|chapters)\.astro_/.test(found)))
        withArticleScript.push(page)
      if (rest.length > 0) withScript.push(page)
    }
    expect(articles).toContain('guide.html')
    expect(withArticleScript).toEqual(articles)
    // analytics.html, the guide, how it is built and the landing page: the loaders of their islands; the landing page also the ways in
    // (script-allowlist.ts). Its translations are the same page.
    // The contact page, the statistics and the guide in a language are the same page: the form's script, the islands and
    // chapter 1's game, wherever the language prefix puts them.
    const ownContact = (page: string) =>
      prefixOf(page) !== undefined && /\/(?:analytics|contact|guide)\.html$/.test(page)
    expect(
      withScript
        .filter((page) => page === 'index.html' || !landingFile.test(page))
        .filter((page) => !ownContact(page))
        .toSorted(),
    ).toEqual([
      'analytics.html',
      'contact.html',
      'guide.html',
      'how-it-is-built.html',
      'index.html',
    ])
  })
})

// The German pages (fold-seo-legal): the English pages' sections, ids and facts, in German; a draft with the language.
const germanBanned = /DSGVO-konform|keine personenbezogenen Daten|\banonym|keine Cookies?\b/gi

/** The ids inside <main>: the frame's own (header, footer) differ by language, the page's do not. */
const mainIds = (html: string) => idsOf(/<main[^>]*>([\s\S]*)<\/main>/.exec(html)?.[1] ?? '')

describe.each(['fixture-production', 'fixture-beta', 'beta'] as const)(
  'the German legal pages, build %s',
  (output) => {
    const root = outputRoot(output)
    const fixture = output.startsWith('fixture')
    const owner = fixture ? standIn : { address: ownerAddress, email: ownerEmail }

    test('/de/privacy has the English page ids and every figure in German', async () => {
      const html = await readText(root, 'de/privacy.html')
      const english = await readText(root, 'privacy.html')
      expect([...mainIds(html)]).toEqual([...mainIds(english)])
      const text = textOf(html)
      for (const fact of Object.values(privacyFacts)) expect(text).toContain(fact.de)
      for (const part of [
        '/api/u',
        '/room/:slug',
        'fpp:v9:',
        'basalt:scheme',
        'umami.disabled',
        'Art. 6 Abs. 1 lit. f DSGVO',
        'wir setzen kein Cookie',
      ])
        expect(text).toContain(part)
      expect(html.match(germanBanned) ?? []).toEqual([])
      expect(html).toContain('href="/de/contact"')
      expect(html).toContain('href="/de/imprint"')
      expect(html).toContain('<html lang="de"')
      // The header's language menu names each row's language; nothing else on the page is English.
      expect(withoutLanguageLinks(html)).not.toMatch(/\slang="en"/)
    })

    test('/de/privacy names the controller and, where set, the owner', async () => {
      const html = await readText(root, 'de/privacy.html')
      const controller = new Map(sectionsOf(html)).get('Wer verantwortlich ist')
      expect(controller).toContain(identity.author)
      for (const line of [...owner.address, owner.email]) expect(controller).toContain(line)
    })

    test('/de/imprint has the English page ids, the § 5 DDG block and the owner', async () => {
      const html = await readText(root, 'de/imprint.html')
      const english = await readText(root, 'imprint.html')
      expect([...mainIds(html)]).toEqual([...mainIds(english)])
      expect(html).toMatch(/<h1[^>]*>Impressum<\/h1>/)
      const block = imprintBlock(owner.address, owner.email, 'de')
      const text = visibleText(html)
      expect(text).toContain('Impressum Angaben gemäß § 5 DDG und § 18 Abs. 1 MStV')
      for (const line of block.lines) expect(text).toContain(line)
      if (block.responsible) expect(text).toContain(block.responsible)
      expect(mailtoLinks(html)).toEqual(owner.email ? [owner.email] : [])
      expect(sectionsOf(html).map(([heading]) => heading)).toHaveLength(5)
      expect(html).toContain('href="/de/contact"')
      expect(html).toContain('href="/de/privacy"')
      expect(html).toContain('(2011/83/EU)')
      // The header's language menu names each row's language; nothing else on the page is English.
      expect(withoutLanguageLinks(html)).not.toMatch(/\slang="en"/)
    })
  },
)

test('production holds the German legal pages', async () => {
  const files = await listFiles(outputRoot('production'))
  expect(files.filter((file) => /^de\/(imprint|privacy)\.html$/.test(file)).toSorted()).toEqual([
    'de/imprint.html',
    'de/privacy.html',
  ])
})
