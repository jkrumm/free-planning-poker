import { describe, expect, test } from 'bun:test'
import { page as german } from '../src/strings.pages.de.ts'
import { canonicalOf, fieldOf, listFiles, metaOf, outputRoot, readText } from './output.ts'

const origin = 'https://free-planning-poker.com'
const pages = ['about', 'contact', 'self-hosting'] as const
const alternates = (html: string) =>
  [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((match) => [
    match[1],
    match[2],
  ])
const commands = (html: string, name: string) =>
  new RegExp(`<pre data-commands="${name}">[\\s\\S]*?</pre>`).exec(html)?.[0]

describe('a build with German published', () => {
  const root = outputRoot('fixture-production')
  const read = (file: string) => readText(root, file)

  test.each(pages)(
    '/de/%s is a German page with its own canonical and its versions named',
    async (page) => {
      const html = await read(`de/${page}.html`)
      expect(html).toContain('<html lang="de"')
      expect(canonicalOf(html)).toBe(`${origin}/de/${page}`)
      expect(metaOf(html, 'robots')).toBe('index, follow')
      expect(alternates(html)).toEqual([
        ['en', `${origin}/${page}`],
        ['de', `${origin}/de/${page}`],
        ['x-default', `${origin}/${page}`],
      ])
      expect(alternates(await read(`${page}.html`))).toEqual(
        alternates(html).map(([tag, href]) => [tag, href]),
      )
    },
  )

  test('the pages speak German: headings, answers and the title', async () => {
    const about = await read('de/about.html')
    for (const heading of [
      german.about.why,
      german.about.writing,
      german.about.code,
      german.about.contribute,
    ])
      expect(about).toContain(`>${heading.heading}</h2>`)
    const hosting = await read('de/self-hosting.html')
    for (const heading of [
      german.selfHosting.needs,
      german.selfHosting.start,
      german.selfHosting.notIncluded,
    ])
      expect(hosting).toContain(`>${heading.heading}</h2>`)
    expect(hosting).toMatch(new RegExp(`<h1[^>]*>${german.selfHosting.heading}</h1>`))
    expect(hosting).toContain('Self-Hosting | Free Planning Poker')
    const contact = await read('de/contact.html')
    expect(contact).toContain(`data-sending="${german.contact.status.sending}"`)
    expect(contact).toContain(`data-unavailable="${german.contact.status.unavailable}"`)
    expect(contact).toMatch(new RegExp(`<h1[^>]*>${german.contact.heading}</h1>`))
  })

  test('the commands of /de/self-hosting are the English blocks, byte for byte', async () => {
    const english = await read('self-hosting.html')
    const translated = await read('de/self-hosting.html')
    for (const name of ['start', 'update', 'backup', 'restore']) {
      expect(commands(english, name), name).toBeDefined()
      expect(commands(translated, name), name).toBe(commands(english, name))
    }
  })

  test('the contact form of /de/contact has the limits of the English one', async () => {
    const english = await read('contact.html')
    const translated = await read('de/contact.html')
    for (const name of ['name', 'email', 'subject', 'message']) {
      const { placeholder: _english, ...ours } = fieldOf(english, name) ?? {}
      const { placeholder: _german, ...theirs } = fieldOf(translated, name) ?? {}
      expect(Object.keys(ours), name).not.toEqual([])
      expect(theirs, name).toEqual(ours)
    }
  })

  test('a link to a page the language has goes to it, its anchor kept', async () => {
    const html = await read('de/about.html')
    expect(html).toContain('href="/de/self-hosting"')
    expect(html).toContain('href="/de/contact"')
    expect(html).toContain('href="/de/imprint#license"')
    expect(html).not.toContain('href="/imprint#license"')
  })
})

describe('production, where German is a draft', () => {
  test('no static page exists in German', async () => {
    const files = await listFiles(outputRoot('production'))
    for (const page of pages) expect(files).not.toContain(`de/${page}.html`)
  })
})

describe('the beta build', () => {
  test.each(pages)('/de/%s is a marked draft', async (page) => {
    const html = await readText(outputRoot('beta'), `de/${page}.html`)
    expect(html).toContain('<html lang="de"')
    expect(metaOf(html, 'robots')).toBe('noindex, nofollow')
  })
})
