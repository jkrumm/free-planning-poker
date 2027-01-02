import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'bun:test'
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { LANDING_LANGUAGES } from '../data/landing-languages.ts'
import { renderSocialImage } from '../lib/social-image.ts'
import { siteOrigin } from '../lib/site.ts'
import { socialImagePath, socialImageSize } from '../lib/social.ts'
import { landingStrings } from '../strings.landing.ts'
import { drawingSource, installedParts, socialImages } from './social-images.ts'

type Input = Parameters<typeof renderSocialImage>[0]

const parts = {
  template: 'template one',
  tokens: 'tokens one',
  table: 'table one',
  versions: { satori: '1.0.0', '@fontsource/inter': '1.0.0' },
}

let root: string
let run = 0
let cache: string
let drawn: Input[]

beforeAll(async () => {
  root = await mkdtemp(join(tmpdir(), 'fpp-social-images-'))
})
afterAll(() => rm(root, { recursive: true, force: true }))
beforeEach(() => {
  run += 1
  cache = join(root, `cache-${run}`)
  drawn = []
})

/** Stands in for satori and resvg: bytes that name their input and the how-many-th drawing they are. */
const draw = (input: Input) => {
  drawn.push(input)
  return Promise.resolve(new TextEncoder().encode(`${JSON.stringify(input)} #${drawn.length}`))
}

const page = (title: string, image = `${siteOrigin}/og/index.png`) =>
  `<meta property="og:image" content="${image}"><meta property="og:title" content="${title}"><meta property="og:description" content="A page">`

/** One build of one page into a target's own directory; gives back the picture's bytes and the logged count. */
async function build(
  target: string,
  html: string,
  {
    source = drawingSource(parts),
    drawing = draw,
  }: { source?: string; drawing?: typeof draw } = {},
) {
  const dir = join(root, `${target}-${run}`)
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, 'index.html'), html)
  const lines: string[] = []
  const hook = socialImages({ cache, source, draw: drawing }).hooks['astro:build:done']
  await hook?.({
    dir: pathToFileURL(`${dir}/`),
    logger: { info: (line: string) => lines.push(line) },
  } as unknown as Parameters<NonNullable<typeof hook>>[0])
  return { png: await readFile(join(dir, 'og/index.png')), lines }
}

describe('the home card', () => {
  test('each language home is drawn with its promise over the table, every other page without', async () => {
    for (const { locale, path } of LANDING_LANGUAGES) {
      drawn = []
      const image = `${siteOrigin}${socialImagePath(path)}`
      const dir = join(root, `home-${locale}-${run}`)
      await mkdir(dir, { recursive: true })
      await writeFile(join(dir, 'index.html'), page('Planning poker', image))
      await writeFile(join(dir, 'guide.html'), page('Guide', `${siteOrigin}/og/guide.png`))
      const hook = socialImages({ cache, source: drawingSource(parts), draw }).hooks[
        'astro:build:done'
      ]
      await hook?.({
        dir: pathToFileURL(`${dir}/`),
        logger: { info: () => {} },
      } as unknown as Parameters<NonNullable<typeof hook>>[0])
      const promises = new Map(drawn.map((input) => [input.title, input.promise]))
      expect(promises.get('Planning poker')).toBe(landingStrings[locale].landing.hero.line)
      expect(promises.get('Guide')).toBeUndefined()
      cache = join(root, `cache-${run}-${locale}`)
    }
  })

  test('the card with the longest promise is a 1200 by 630 PNG under 600 KB', async () => {
    const promise = Object.values(landingStrings)
      .map(({ landing }) => landing.hero.line)
      .toSorted((a, b) => b.length - a.length)[0]!
    const png = await renderSocialImage({
      siteName: 'Free-Planning-Poker.com',
      title: 'Planning poker',
      description: 'A page',
      promise,
      size: socialImageSize,
    })
    const header = new DataView(png.buffer, png.byteOffset)
    expect([header.getUint32(16), header.getUint32(20)]).toEqual([1200, 630])
    expect(png.byteLength).toBeLessThan(600_000)
  })
})

describe('the cache of drawings', () => {
  test('two targets with one title draw once, write the same bytes and count the same', async () => {
    const production = await build('production', page('Planning poker'))
    const beta = await build('beta', page('Planning poker'))
    expect(drawn).toHaveLength(1)
    expect(beta.png.equals(production.png)).toBe(true)
    expect(production.lines).toEqual(['1 social images'])
    expect(beta.lines).toEqual(['1 social images'])
  })

  test('a changed title draws again', async () => {
    await build('production', page('Planning poker'))
    await build('beta', page('Scrum poker'))
    expect(drawn.map((input) => input.title)).toEqual(['Planning poker', 'Scrum poker'])
  })

  test('a changed template, tokens file, table picture, renderer or font version draws again', async () => {
    const changes = [
      parts,
      { ...parts, template: 'template two' },
      { ...parts, tokens: 'tokens two' },
      { ...parts, table: 'table two' },
      { ...parts, versions: { ...parts.versions, satori: '1.0.1' } },
      { ...parts, versions: { ...parts.versions, '@fontsource/inter': '1.0.1' } },
    ]
    for (const [index, change] of changes.entries()) {
      await build('production', page('Planning poker'), { source: drawingSource(change) })
      expect(drawn).toHaveLength(index + 1)
    }
  })

  test('the real parts hold the bytes of every file and the version of every package the template reads', async () => {
    const read = (path: string) => readFile(new URL(path, import.meta.url), 'utf8')
    const template = await read('../lib/social-image.ts')
    const real = installedParts()
    expect(real.template).toBe(template)
    expect(real.tokens).toBe(await read('../tokens.json'))

    expect(real.table).toBe(
      await readFile(new URL('../lib/share-table.png', import.meta.url), 'base64'),
    )

    const imported = [...template.matchAll(/^import .* from '([^']+)'/gm)].map(
      ([, name = '']) => name,
    )
    expect(imported.filter((name) => name.startsWith('.'))).toEqual(['../tokens.json'])
    const packages = imported.filter((name) => !/^(?:node:|\.)/.test(name))
    const fonts = [...template.matchAll(/\bfont\('([^']+)'/g)].map(
      ([, name]) => `@fontsource/${name}`,
    )
    expect(new Set(Object.keys(real.versions))).toEqual(new Set([...packages, ...fonts]))

    const manifest = JSON.parse(await read('../../package.json')) as {
      dependencies: Record<string, string>
    }
    for (const [name, version] of Object.entries(real.versions))
      expect(version).toBe(manifest.dependencies[name] ?? 'not a dependency')
  })

  test('each size of one title is its own drawing', async () => {
    const crop = JSON.stringify({ '@type': 'Article', image: [`${siteOrigin}/og/index-1x1.png`] })
    const html = `${page('Planning poker')}<script type="application/ld+json">${crop}</script>`
    expect((await build('production', html)).lines).toEqual(['2 social images'])
    expect(drawn.map(({ size }) => size.height)).toEqual([630, 1200])
  })

  test('a drawing that fails leaves nothing in the cache', async () => {
    const failing = () => Promise.reject(new Error('no glyph'))
    await expect(build('production', page('Planning poker'), { drawing: failing })).rejects.toThrow(
      'no glyph',
    )
    expect(await readdir(cache).catch(() => [])).toEqual([])
  })

  test('a page with no title or an image of another site fails with a full cache too', async () => {
    await build('production', page('Planning poker'))
    await expect(
      build('beta', `<meta property="og:image" content="${siteOrigin}/og/index.png">`),
    ).rejects.toThrow('index.html: no og:image, og:title or og:description')
    await expect(
      build('beta', page('Planning poker', 'https://example.com/og/index.png')),
    ).rejects.toThrow(`is not on ${siteOrigin}`)
  })
})
