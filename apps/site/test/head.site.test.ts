import { describe, expect, test } from 'bun:test'
import { headProblems } from './head.ts'
import { allOutputs, listFiles, outputRoot, pngSize, propertyOf, readText } from './output.ts'
import { readFile } from 'node:fs/promises'
import tokens from '../src/tokens.json'
import { join } from 'node:path'
import { LANDING_LANGUAGES } from '../src/data/landing-languages.ts'
import { landingStrings } from '../src/strings.landing.ts'

describe.each(allOutputs)('the head of every page, build %s', (output) => {
  test('has a title, a description, a canonical link and a social image that exists', async () => {
    const root = outputRoot(output)
    const files = await listFiles(root)
    const known = new Set(files)
    const failed: string[] = []
    for (const rel of files.filter((file) => file.endsWith('.html'))) {
      const html = await readText(root, rel)
      for (const problem of headProblems(html, (path) => known.has(path.slice(1))))
        failed.push(`${rel}: ${problem}`)
    }
    expect(failed).toEqual([])
  })

  test('every card is a PNG of 1200 by 630 pixels', async () => {
    const root = outputRoot(output)
    const cards = new Set<string>()
    for (const rel of (await listFiles(root)).filter((file) => file.endsWith('.html'))) {
      const image = propertyOf(await readText(root, rel), 'og:image')
      if (image !== undefined) cards.add(new URL(image).pathname.slice(1))
    }
    expect(cards.size).toBeGreaterThan(0)
    for (const rel of cards) {
      expect({ rel, size: pngSize(await readFile(join(root, rel))) }).toEqual({
        rel,
        size: { width: 1200, height: 630 },
      })
    }
  })

  test('each language home names the table card, under 600 KB, and says what it shows', async () => {
    const root = outputRoot(output)
    const files = new Set(await listFiles(root))
    let homes = 0
    for (const { locale, path } of LANDING_LANGUAGES) {
      const rel = `${path === '/' ? 'index' : path.slice(1)}.html`
      // A draft language has no page in production.
      if (!files.has(rel)) continue
      const html = await readText(root, rel)
      const image = new URL(propertyOf(html, 'og:image') ?? '').pathname.slice(1)
      expect((await readFile(join(root, image))).byteLength).toBeLessThan(600_000)
      expect(propertyOf(html, 'og:image:alt')).toContain(landingStrings[locale].landing.hero.line)
      homes += 1
    }
    expect(homes).toBeGreaterThan(0)
  })

  test('every page has an image and no image is left over', async () => {
    const root = outputRoot(output)
    const files = await listFiles(root)
    const named = new Set<string>()
    // The card of a page, and for an Article its three crops, which its JSON-LD names.
    for (const rel of files.filter((file) => file.endsWith('.html'))) {
      for (const [image] of (await readText(root, rel)).matchAll(/\/og\/[^"\s]*?\.png/g))
        named.add(image.slice(1))
    }
    expect(files.filter((file) => file.startsWith('og/')).toSorted()).toEqual([...named].toSorted())
  })
})

// The mark is decorative (empty alt), so the name stays the link's text.
const brandMark =
  /<a [^>]*href="[^"]*"[^>]*>\s*<img src="\/favicon\.svg" alt(?:="")? width="28" height="28"[^>]*>\s*(?:<span[^>]*>)?[^<\s]/

const once = (html: string, pattern: RegExp) => [...html.matchAll(new RegExp(pattern, 'g'))].length

// One entry per tag the head must carry exactly once on every page, the 404 page and a draft on beta included.
const singles: [string, RegExp][] = [
  ['charset', /<meta charset=/],
  ['viewport', /<meta name="viewport"/],
  ['color-scheme', /<meta name="color-scheme"/],
  ['title', /<title>/],
  ['description', /<meta name="description"/],
  ['canonical', /<link rel="canonical"/],
  ['robots', /<meta name="robots"/],
  ['darkreader-lock', /<meta name="darkreader-lock"/],
  ['theme-color light', /<meta name="theme-color" media="\(prefers-color-scheme: light\)"/],
  ['theme-color dark', /<meta name="theme-color" media="\(prefers-color-scheme: dark\)"/],
  ['icon ico', /<link rel="icon" href="\/favicon\.ico"/],
  ['icon svg', /<link rel="icon" href="\/favicon\.svg"/],
  ['apple-touch-icon', /<link rel="apple-touch-icon" href="\/apple-touch-icon\.png"/],
  ['manifest', /<link rel="manifest" href="\/site\.webmanifest"/],
  ...[
    'og:site_name',
    'og:locale',
    'og:type',
    'og:title',
    'og:description',
    'og:url',
    'og:image',
    'og:image:type',
    'og:image:width',
    'og:image:height',
    'og:image:alt',
  ].map((property): [string, RegExp] => [property, new RegExp(`<meta property="${property}"`)]),
  ...['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image'].map(
    (name): [string, RegExp] => [name, new RegExp(`<meta name="${name}"`)],
  ),
]

describe.each(allOutputs)('the site head, build %s', (output) => {
  test('every page carries each tag of the head exactly once', async () => {
    const root = outputRoot(output)
    const failed: string[] = []
    for (const rel of (await listFiles(root)).filter((file) => file.endsWith('.html'))) {
      const html = await readText(root, rel)
      for (const [name, pattern] of singles) {
        const found = once(html, pattern)
        if (found !== 1) failed.push(`${rel}: ${name} ${found} times`)
      }
    }
    expect(failed).toEqual([])
  })

  test('the theme color of each scheme is the canvas of its scheme', async () => {
    const html = await readText(outputRoot(output), 'guide.html')
    const light =
      /<meta name="theme-color" media="\(prefers-color-scheme: light\)" content="(#[0-9a-f]{6})"/.exec(
        html,
      )
    const dark =
      /<meta name="theme-color" media="\(prefers-color-scheme: dark\)" content="(#[0-9a-f]{6})"/.exec(
        html,
      )
    expect(light?.[1]).toBe(tokens.schemes.light.canvas)
    expect(dark?.[1]).toBe(tokens.schemes.dark.canvas)
  })

  test('every linked icon and every icon of the manifest is a file of the build', async () => {
    const root = outputRoot(output)
    const known = new Set(await listFiles(root))
    const html = await readText(root, 'index.html')
    const linked = [
      ...html.matchAll(/<link rel="(?:icon|apple-touch-icon|manifest)" href="([^"]+)"/g),
    ].map((match) => match[1] ?? '')
    expect(linked.length).toBe(4)
    const manifest = JSON.parse(await readText(root, 'site.webmanifest')) as {
      icons: { src: string }[]
    }
    for (const path of [...linked, ...manifest.icons.map((icon) => icon.src)])
      expect({ path, exists: known.has(path.slice(1)) }).toEqual({ path, exists: true })
  })

  test('the brand of the header and of the footer is the chip beside the name', async () => {
    const root = outputRoot(output)
    const failed: string[] = []
    for (const rel of (await listFiles(root)).filter((file) => file.endsWith('.html'))) {
      const html = await readText(root, rel)
      for (const part of ['header', 'footer']) {
        const block = new RegExp(`<${part}[\\s>][\\s\\S]*?</${part}>`, 'g')
        const blocks = [...html.matchAll(block)].map((match) => match[0])
        if (!blocks.some((found) => brandMark.test(found))) failed.push(`${rel}: ${part}`)
      }
    }
    expect(failed).toEqual([])
  })

  test('the svg icon is the poker chip of version 1', async () => {
    expect(await readText(outputRoot(output), 'favicon.svg')).toContain('M202.2 200.8')
  })

  test('the touch icon and the manifest icons are PNGs of the size they name', async () => {
    const root = outputRoot(output)
    expect(pngSize(await readFile(join(root, 'apple-touch-icon.png')))).toEqual({
      width: 180,
      height: 180,
    })
    const manifest = JSON.parse(await readText(root, 'site.webmanifest')) as {
      icons: { src: string; sizes: string; type: string }[]
    }
    for (const icon of manifest.icons.filter((entry) => entry.type === 'image/png')) {
      const [width, height] = icon.sizes.split('x').map(Number)
      expect(pngSize(await readFile(join(root, icon.src.slice(1)))), icon.src).toEqual({
        width: width!,
        height: height!,
      })
    }
  })
})
