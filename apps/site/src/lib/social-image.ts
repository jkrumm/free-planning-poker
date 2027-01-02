import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Resvg } from '@resvg/resvg-js'
import satori from 'satori'
import tokens from '../tokens.json' with { type: 'json' }

// The colours of the light scheme in the token sheet (basalt-ui tokens:css --format json), so a palette change redraws the picture.
const { canvas, ink, brand } = tokens.schemes.light
const inkMuted = tokens.schemes.light['ink-muted']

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

// The room card's table under the site's name, without its title, line or seat, drawn by apps/room/scripts/link-preview/draw.ts: dark in both schemes.
const table = `data:image/png;base64,${readFileSync(fileURLToPath(new URL('./share-table.png', import.meta.url))).toString('base64')}`
const chalk = tokens.schemes.dark.ink

type Size = { width: number; height: number }

// `key` makes a node a React element to the type checker, which satori's signature asks for once React's types are installed.
type Node = {
  type: string
  key: null
  props: {
    style?: Record<string, string | number>
    children?: Node[] | string
    src?: string
    width?: number
    height?: number
  }
}

const box = (style: Record<string, string | number>, children: Node[] | string): Node => ({
  type: 'div',
  key: null,
  props: { style: { display: 'flex', ...style }, children },
})

/** A text cut at a word boundary to fit its box, with an ellipsis. */
function clamp(text: string, max: number): string {
  if (text.length <= max) return text
  return `${text.slice(0, max).replace(/\s+\S*$/, '')}…`
}

/** The home page's card: the table, which carries the site's name, and the page's promise in the middle of its felt. */
function homeTemplate(promise: string, size: Size): Node {
  return box({ width: size.width, height: size.height, fontFamily: 'Inter, Noto Sans SC' }, [
    { type: 'img', key: null, props: { src: table, width: size.width, height: size.height } },
    box(
      {
        position: 'absolute',
        // The felt's middle: the table stands below the name, and no card reaches into this box.
        top: 260,
        left: 290,
        width: 620,
        height: 180,
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        textWrap: 'balance',
        fontSize: 58,
        fontWeight: 700,
        lineHeight: 1.15,
        color: chalk,
      },
      promise,
    ),
  ])
}

/**
 * The template of every other social image: the site name, the page's title, its description. Plain on purpose, with the colours of basalt-ui's tokens. Built from a tree of plain objects, so no JSX runtime is involved.
 */
function template(input: {
  siteName: string
  title: string
  description: string
  size: Size
}): Node {
  const contentWidth = input.size.width - 2 * padding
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
      borderBottom: `16px solid ${brand}`,
      fontFamily: 'Inter, Noto Sans SC',
    },
    [
      box({ fontSize: 32, fontWeight: 700 }, input.siteName),
      box({ flexDirection: 'column', gap: 24, width: contentWidth }, [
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
  /** The home page's card: this line over the card table, in place of the title and description. */
  promise?: string
  size: Size
}): Promise<Uint8Array> {
  const node =
    input.promise === undefined ? template(input) : homeTemplate(input.promise, input.size)
  const svg = await satori(node, {
    ...input.size,
    fonts,
  })
  const png = new Resvg(svg, {
    fitTo: { mode: 'width', value: input.size.width },
    font: { loadSystemFonts: false },
  }).render()
  return png.asPng()
}
