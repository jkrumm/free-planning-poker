import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { Resvg } from '@resvg/resvg-js'
import satori from 'satori'
import tokens from '../tokens.json' with { type: 'json' }

// The colours of a scheme in the token sheet (basalt-ui tokens:css --format json), so a palette change redraws the picture.
// The social card is light; the dark one is drawn only for the cards a page shows while the reader's scheme is dark.
type Scheme = keyof typeof tokens.schemes
const colours = (scheme: Scheme) => {
  const { canvas, ink, brand } = tokens.schemes[scheme]
  return { canvas, ink, brand, inkMuted: tokens.schemes[scheme]['ink-muted'] }
}

// Inter (OFL), the Latin subset of @fontsource/inter in two weights, and behind it Noto Sans SC (OFL) for the glyphs of
// the Chinese page, which Inter lacks. satori reads TrueType, OpenType and WOFF, not WOFF2.
// Resolved through require: import.meta.resolve is not available while Vite loads astro.config.ts, which imports this.
const require = createRequire(import.meta.url)
const font = (family: string, file: string) =>
  readFileSync(join(dirname(require.resolve(`@fontsource/${family}/package.json`)), 'files', file))
const fonts = ([400, 700] as const).flatMap((weight) => [
  {
    name: 'Inter',
    data: font('inter', `inter-latin-${weight}-normal.woff`),
    weight,
    style: 'normal' as const,
  },
  {
    name: 'Noto Sans SC',
    data: font('noto-sans-sc', `noto-sans-sc-chinese-simplified-${weight}-normal.woff`),
    weight,
    style: 'normal' as const,
  },
])

const padding = 72

type Size = { width: number; height: number }

// `key` makes a node a React element to the type checker, which satori's signature asks for once React's types are installed.
type Node = {
  type: string
  key: null
  props: { style?: Record<string, string | number>; children?: Node[] | string }
}

/** A text cut at a word boundary to fit its box, with an ellipsis. */
function clamp(text: string, max: number): string {
  if (text.length <= max) return text
  return `${text.slice(0, max).replace(/\s+\S*$/, '')}…`
}

/**
 * The one template of every social image: the site name, the page's title, its description. Plain on purpose, with the colours of basalt-ui's tokens. Built from a tree of plain objects, so no JSX runtime is involved.
 * The picture of a card (`card`) is the title alone: the card prints the description, the page around it names the
 * site, and no brand band runs across it.
 */
function template(input: {
  siteName: string
  title: string
  description: string
  size: Size
  scheme: Scheme
  card: boolean
}): Node {
  const { canvas, ink, brand, inkMuted } = colours(input.scheme)
  const contentWidth = input.size.width - 2 * padding
  const box = (style: Record<string, string | number>, children: Node[] | string): Node => ({
    type: 'div',
    key: null,
    props: { style: { display: 'flex', ...style }, children },
  })
  return box(
    {
      width: input.size.width,
      height: input.size.height,
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding,
      boxSizing: 'border-box',
      backgroundColor: canvas,
      color: ink,
      ...(input.card ? {} : { borderBottom: `16px solid ${brand}` }),
      fontFamily: 'Inter, Noto Sans SC',
    },
    [
      input.card ? box({}, []) : box({ fontSize: 32, fontWeight: 700 }, input.siteName),
      input.card
        ? box(
            {
              display: 'block',
              width: contentWidth,
              fontSize: 76,
              fontWeight: 700,
              lineHeight: 1.1,
            },
            clamp(input.title, 90),
          )
        : box({ flexDirection: 'column', gap: 24, width: contentWidth }, [
            box(
              {
                display: 'block',
                width: contentWidth,
                fontSize: 64,
                fontWeight: 700,
                lineHeight: 1.1,
              },
              clamp(input.title, 80),
            ),
            box(
              {
                display: 'block',
                width: contentWidth,
                fontSize: 32,
                fontWeight: 400,
                lineHeight: 1.3,
                color: inkMuted,
              },
              clamp(input.description, 170),
            ),
          ]),
    ],
  )
}

/** A PNG of the given size for one page: the 1200 by 630 card, or an Article's crop. Nothing is read from the system: fonts come from the package, so every host draws the same pixels. */
export async function renderSocialImage(input: {
  siteName: string
  title: string
  description: string
  size: Size
  scheme?: Scheme
  card?: boolean
}): Promise<Uint8Array> {
  const svg = await satori(template({ scheme: 'light', card: false, ...input }), {
    ...input.size,
    fonts,
  })
  const png = new Resvg(svg, {
    fitTo: { mode: 'width', value: input.size.width },
    font: { loadSystemFonts: false },
  }).render()
  return png.asPng()
}
