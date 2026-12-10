import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { AstroIntegration } from 'astro'
import { renderSocialImage } from '../lib/social-image.ts'
import { siteOrigin } from '../lib/site.ts'
import { cropOf, hasThumbnail, socialImageSize, thumbnailPaths } from '../lib/social.ts'
import { strings } from '../strings.en.ts'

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

/**
 * One social image per built page, written where the page's og:image names it, from the page's own og:title and
 * og:description: the page stays the one source of both. It runs at the end of the build and nothing runs at request
 * time. A page with no og:image is a bug of the layout, so it fails the build.
 */
export function socialImages(): AstroIntegration {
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
          // The picture names the site once, in its own line: the title is drawn without the page title's brand prefix.
          const drawn = title.startsWith(strings.titlePrefix)
            ? title.slice(strings.titlePrefix.length)
            : title
          const page = `/${rel.replace(/\.html$/, '')}`
          const cards = hasThumbnail(page)
            ? (['light', 'dark'] as const).map((scheme) => ({
                url: new URL(thumbnailPaths(page)[scheme], siteOrigin).href,
                size: socialImageSize,
                scheme,
                card: true,
              }))
            : []
          for (const { url, size, scheme, card } of [
            { url: image, size: socialImageSize, scheme: 'light' as const, card: false },
            ...articleImages(html, rel).map((crop) => ({
              ...crop,
              scheme: 'light' as const,
              card: false,
            })),
            ...cards,
          ]) {
            const link = new URL(url)
            if (link.origin !== siteOrigin)
              throw new Error(`${rel}: ${url} is not on ${siteOrigin}`)
            const target = join(root, link.pathname)
            await mkdir(dirname(target), { recursive: true })
            await writeFile(
              target,
              await renderSocialImage({
                siteName: strings.siteName,
                title: drawn,
                description,
                size,
                scheme,
                card,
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
