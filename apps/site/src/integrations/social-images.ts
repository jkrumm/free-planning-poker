import { createHash, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { AstroIntegration } from 'astro'
import { LANDING_LANGUAGES } from '../data/landing-languages.ts'
import { renderSocialImage } from '../lib/social-image.ts'
import { siteOrigin } from '../lib/site.ts'
import { cropOf, socialImagePath, socialImageSize } from '../lib/social.ts'
import { strings } from '../strings.en.ts'
import { landingStrings } from '../strings.landing.ts'

const entities: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
}

/** The content of `<meta property="<property>" content="...">`, entities decoded. */
function metaProperty(html: string, property: string): string | undefined {
  const match = new RegExp(`<meta property="${property}" content="([^"]*)"`).exec(html)
  return match?.[1]?.replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => entities[entity] ?? entity)
}

/**
 * The crops an Article names in its JSON-LD image list, each with the size its file name gives. A name that is no crop
 * fails the build, so the list and the files cannot drift apart.
 */
function articleImages(
  html: string,
  rel: string,
): { url: string; size: { width: number; height: number } }[] {
  const images: { url: string; size: { width: number; height: number } }[] = []
  for (const [, block] of html.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
  )) {
    const data = JSON.parse(block ?? '') as { '@type'?: unknown; image?: unknown }
    if (data['@type'] !== 'Article' || !Array.isArray(data.image)) continue
    for (const url of data.image.filter((item): item is string => typeof item === 'string')) {
      const size = cropOf(new URL(url).pathname)
      if (size === undefined) throw new Error(`${rel}: ${url} is not an Article crop`)
      images.push({ url, size })
    }
  }
  return images
}

/** The home page of each language, by the path of its card: the promise its card carries. */
const homePromises = new Map(
  LANDING_LANGUAGES.map(({ locale, path }) => [
    socialImagePath(path),
    landingStrings[locale].landing.hero.line,
  ]),
)

type SourceParts = {
  template: string
  tokens: string
  table: string
  versions: Record<string, string>
}

/** What a drawing reads besides its input, as one hash: any change of these bytes or versions draws every picture again. */
export function drawingSource(parts: SourceParts): string {
  return createHash('sha256')
    .update(
      JSON.stringify([parts.template, parts.tokens, parts.table, Object.entries(parts.versions)]),
    )
    .digest('hex')
}

/** The parts of the real template, read from this checkout and its installed packages. */
export function installedParts(): SourceParts {
  const require = createRequire(import.meta.url)
  const text = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8')
  const version = (name: string) =>
    (
      JSON.parse(readFileSync(require.resolve(`${name}/package.json`), 'utf8')) as {
        version: string
      }
    ).version
  return {
    template: text('../lib/social-image.ts'),
    tokens: text('../tokens.json'),
    table: readFileSync(
      fileURLToPath(new URL('../lib/share-table.png', import.meta.url)),
      'base64',
    ),
    versions: {
      satori: version('satori'),
      '@resvg/resvg-js': version('@resvg/resvg-js'),
      '@fontsource/inter': version('@fontsource/inter'),
      '@fontsource/noto-sans-sc': version('@fontsource/noto-sans-sc'),
    },
  }
}

type Drawing = {
  /** The folder that keeps each picture under the hash of what it was drawn from. */
  cache: string
  source: string
  draw: typeof renderSocialImage
}

/** The picture of one input: from the cache, or drawn and kept there. */
async function cachedImage(
  { cache, source, draw }: Drawing,
  input: Parameters<typeof renderSocialImage>[0],
): Promise<Uint8Array> {
  const { siteName, title, description, promise, size } = input
  const key = createHash('sha256')
    .update(
      JSON.stringify([source, siteName, title, description, promise, size.width, size.height]),
    )
    .digest('hex')
  const file = join(cache, `${key}.png`)
  try {
    return await readFile(file)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
  }
  const png = await draw(input)
  await mkdir(cache, { recursive: true })
  // Renamed into place, so a build that is killed or runs beside another never leaves half a picture under a key.
  const partial = join(cache, `${key}.${randomUUID()}.tmp`)
  await writeFile(partial, png)
  await rename(partial, file)
  return png
}

/**
 * One social image per built page, written where the page's og:image names it, from the page's own og:title and
 * og:description: the page stays the one source of both. It runs at the end of the build and nothing runs at request
 * time. A page with no og:image is a bug of the layout, so it fails the build. The targets are built one after the other
 * and share most titles, so each picture is drawn once and copied from the cache after that; tests pass their own drawing.
 */
export function socialImages(
  drawing: Drawing = {
    cache: fileURLToPath(new URL('../../node_modules/.cache/social-images', import.meta.url)),
    source: drawingSource(installedParts()),
    draw: renderSocialImage,
  },
): AstroIntegration {
  return {
    name: 'fpp-social-images',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir)
        const files = await readdir(root, { recursive: true })
        let count = 0
        for (const rel of files.filter((file) => file.endsWith('.html'))) {
          const html = await readFile(join(root, rel), 'utf8')
          const image = metaProperty(html, 'og:image')
          const title = metaProperty(html, 'og:title')
          const description = metaProperty(html, 'og:description')
          if (image === undefined || title === undefined || description === undefined)
            throw new Error(`${rel}: no og:image, og:title or og:description`)
          // The picture names the site once, in its own line: the title is drawn without the page title's brand suffix.
          const drawn = title.endsWith(strings.titleSuffix)
            ? title.slice(0, -strings.titleSuffix.length)
            : title
          for (const { url, size } of [
            { url: image, size: socialImageSize },
            ...articleImages(html, rel),
          ]) {
            const link = new URL(url)
            if (link.origin !== siteOrigin)
              throw new Error(`${rel}: ${url} is not on ${siteOrigin}`)
            const target = join(root, link.pathname)
            await mkdir(dirname(target), { recursive: true })
            await writeFile(
              target,
              await cachedImage(drawing, {
                siteName: strings.siteName,
                title: drawn,
                description,
                // The crops keep the plain template: the table is drawn for the card's size alone.
                ...(size === socialImageSize && { promise: homePromises.get(link.pathname) }),
                size,
              }),
            )
            count += 1
          }
        }
        logger.info(`${count} social images`)
      },
    },
  }
}
