import { canonicalPath } from './canonical.ts'

/** The size of every social image: the 1.91:1 card Facebook, LinkedIn, X and Slack show. */
export const socialImageSize = { width: 1200, height: 630 } as const

/**
 * The three crops of an Article's image, in the order article() lists them: Google asks for 16:9, 4:3 and 1:1 beside
 * the card. Each file sits beside the card of its page, named with the crop's suffix.
 */
export const articleCrops = [
  { suffix: '-16x9', width: 1200, height: 675 },
  { suffix: '-4x3', width: 1200, height: 900 },
  { suffix: '-1x1', width: 1200, height: 1200 },
] as const

/**
 * The site path of the social image of a page: `/og/` plus the page's path, `/og/index.png` for the home page.
 * social-images.ts writes the file there at the end of the build; base.astro names it in og:image.
 */
export function socialImagePath(pathname: string): string {
  const path = canonicalPath(pathname)
  return `/og${path === '/' ? '/index' : path}.png`
}

/** The site paths of an Article's three crops, beside the card of the same page. */
export function articleImagePaths(pathname: string): string[] {
  const card = socialImagePath(pathname).slice(0, -'.png'.length)
  return articleCrops.map((crop) => `${card}${crop.suffix}.png`)
}

/** The crop a site path names, with its size; undefined for a path that is not one of the crops. */
export function cropOf(path: string): (typeof articleCrops)[number] | undefined {
  return articleCrops.find((crop) => path.endsWith(`${crop.suffix}.png`))
}
