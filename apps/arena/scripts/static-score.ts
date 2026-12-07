/**
 * The scorecard's checks that need no browser, for one entry: the gzip size of its own code and of what it adds to
 * the room's bundle, colour literals in its source, and that it stays inside its directory. Writes
 * arena/scores/<entry>/static.json, which the Playwright run (e2e/arena) turns into floor results.
 *
 *   bun apps/arena/scripts/static-score.ts <entry>
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { gzipSync } from 'node:zlib'
import react from '@vitejs/plugin-react'
import { build, type Rollup } from 'vite'

const root = resolve(import.meta.dir, '../../..')
const name = Bun.argv[2]
if (name === undefined || !/^[a-z0-9][a-z0-9-]*$/.test(name)) {
  console.error('usage: bun apps/arena/scripts/static-score.ts <entry>')
  process.exit(2)
}
/**
 * An entry that only re-exports a package is measured where its code is: the package's source directory and entry
 * module, and only the files its own bundle ships (a sibling export such as the arena's scenario script is not the
 * entry's). Any other entry is measured in its own directory.
 */
const REEXPORTS: Record<string, { dir: string; index: string }> = {
  table: { dir: 'packages/table/src', index: 'entry.tsx' },
}
const measured = REEXPORTS[name] ?? { dir: `arena/entries/${name}`, index: 'index.tsx' }
const dir = join(root, measured.dir)
const index = join(dir, measured.index)
if (!(await Bun.file(index).exists())) {
  console.error(`no entry at ${relative(root, index)}`)
  process.exit(2)
}

/** A sound is inlined as a data URL in a library build; it is not code, so the size leaves its bytes out. */
const SOUND_DATA = /data:audio\/[\w.+-]+;base64,[A-Za-z0-9+/=]+/g
/** Test files are not part of any entry's bundle, so the scan leaves them out. */
const TEST = /\.test\.[tj]sx?$/

/** What the room already ships, so an entry's use of it costs nothing extra. */
const ROOM_PROVIDES = /^(react|react-dom)(\/|$)/
const isBare = (id: string) => !id.startsWith('.') && !id.startsWith('/') && !id.startsWith('\0')

/** Builds the entry as a library, with `external` deciding what is left out, and returns the gzip bytes of the rest. */
async function gzipBytes(
  external: (id: string) => boolean,
): Promise<{ bytes: number; files: string[]; modules: string[] }> {
  const output = (await build({
    configFile: false,
    logLevel: 'silent',
    root: dir,
    plugins: [react()],
    resolve: { dedupe: ['react', 'react-dom'] },
    build: {
      write: false,
      minify: true,
      cssCodeSplit: false,
      lib: { entry: index, formats: ['es'], fileName: 'entry' },
      rolldownOptions: { external },
    },
  })) as Rollup.RollupOutput | Rollup.RollupOutput[]
  const chunks = (Array.isArray(output) ? output : [output]).flatMap((result) => result.output)
  let bytes = 0
  const files: string[] = []
  const modules: string[] = []
  for (const chunk of chunks) {
    if (chunk.type === 'chunk') modules.push(...Object.keys(chunk.modules))
    const source = chunk.type === 'chunk' ? chunk.code.replace(SOUND_DATA, '') : chunk.source
    bytes += gzipSync(typeof source === 'string' ? Buffer.from(source) : Buffer.from(source)).length
    files.push(chunk.fileName)
  }
  return { bytes, files, modules }
}

/** A package resolved from node_modules is a library, whichever specifier reached it: never the entry's own code. */
const isInstalled = (id: string) => /[\\/]node_modules[\\/]/.test(id)

const own = await gzipBytes((id) => isBare(id) || isInstalled(id))
const adds = await gzipBytes((id) => ROOM_PROVIDES.test(id))

// Colour literals: hex, the colour functions and the named colours, outside comments.
const NAMED =
  'aliceblue|antiquewhite|aqua|aquamarine|azure|beige|bisque|black|blanchedalmond|blue|blueviolet|brown|burlywood|cadetblue|chartreuse|chocolate|coral|cornflowerblue|cornsilk|crimson|cyan|darkblue|darkcyan|darkgoldenrod|darkgray|darkgreen|darkgrey|darkkhaki|darkmagenta|darkolivegreen|darkorange|darkorchid|darkred|darksalmon|darkseagreen|darkslateblue|darkslategray|darkslategrey|darkturquoise|darkviolet|deeppink|deepskyblue|dimgray|dimgrey|dodgerblue|firebrick|floralwhite|forestgreen|fuchsia|gainsboro|ghostwhite|gold|goldenrod|gray|green|greenyellow|grey|honeydew|hotpink|indianred|indigo|ivory|khaki|lavender|lavenderblush|lawngreen|lemonchiffon|lightblue|lightcoral|lightcyan|lightgoldenrodyellow|lightgray|lightgreen|lightgrey|lightpink|lightsalmon|lightseagreen|lightskyblue|lightslategray|lightslategrey|lightsteelblue|lightyellow|lime|limegreen|linen|magenta|maroon|mediumaquamarine|mediumblue|mediumorchid|mediumpurple|mediumseagreen|mediumslateblue|mediumspringgreen|mediumturquoise|mediumvioletred|midnightblue|mintcream|mistyrose|moccasin|navajowhite|navy|oldlace|olive|olivedrab|orange|orangered|orchid|palegoldenrod|palegreen|paleturquoise|palevioletred|papayawhip|peachpuff|peru|pink|plum|powderblue|purple|rebeccapurple|red|rosybrown|royalblue|saddlebrown|salmon|sandybrown|seagreen|seashell|sienna|silver|skyblue|slateblue|slategray|slategrey|snow|springgreen|steelblue|tan|teal|thistle|tomato|turquoise|violet|wheat|white|whitesmoke|yellow|yellowgreen'
const COLOUR_PATTERNS: readonly [RegExp, string][] = [
  [/#[0-9a-fA-F]{3,8}\b/g, 'hex colour'],
  [/\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/g, 'colour function'],
]
/** A named colour as a whole word: not part of a class name, a variable or an identifier. */
const NAMED_WORD = new RegExp(`(?<![-\\w.#$@/])(${NAMED})(?![-\\w])`, 'gi')
/** Where a named colour is a colour: a CSS declaration's value, or a string in code (a style object, a class string). */
const CSS_VALUE = /:([^;{}]*)/g
const STRING = /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/g
/** What a stylesheet loads: `@import`, `composes ... from` and `url()`. */
const CSS_REFERENCE =
  /@import\s+(?:url\(\s*)?['"]?([^'")\s;]+)|composes:[^;]*?from\s+['"]([^'"]+)['"]|url\(\s*['"]?([^'")\s]+)['"]?\s*\)/g
const CODE_REFERENCE = /(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g

const stripComments = (source: string) =>
  source
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1')

const lineAt = (source: string, offset: number) => source.slice(0, offset).split('\n').length

const SOURCE = /\.(tsx?|css|svg|html)$/
const scanned =
  REEXPORTS[name] === undefined
    ? [...new Bun.Glob('**/*').scanSync({ cwd: dir })]
    : own.modules
        .filter((module) => module.startsWith(`${dir}${sep}`))
        .map((module) => relative(dir, module))
const files = scanned
  .filter((file) => SOURCE.test(file) && !TEST.test(file))
  .toSorted((a, b) => a.localeCompare(b))
if (files.length === 0) {
  console.error(`no source files to score in ${relative(root, dir)}`)
  process.exit(2)
}
const colours: { file: string; line: number; text: string; kind: string }[] = []
const leaks: { file: string; line: number; specifier: string; why: string }[] = []

/** Imports an entry may not make: the room's transport and server code, and anything outside its own directory. */
const FORBIDDEN =
  /^@fpp\/(room-client|telemetry|api|room|site|arena|e2e)(\/|$)|^@fpp\/room-core\/(server|sim|protocol)$/

const isRelative = (specifier: string) => specifier.startsWith('./') || specifier.startsWith('../')

/** A relative reference that resolves outside the entry's directory. */
function leaves(file: string, specifier: string): boolean {
  const inside = relative(dir, resolve(dirname(join(dir, file)), specifier))
  return inside === '..' || inside.startsWith(`..${sep}`)
}

for (const file of files) {
  const source = stripComments(readFileSync(join(dir, file), 'utf8'))
  const isCss = file.endsWith('.css')
  source.split('\n').forEach((text, number) => {
    for (const [pattern, kind] of COLOUR_PATTERNS)
      for (const match of text.matchAll(pattern))
        colours.push({ file, line: number + 1, text: match[0], kind })
  })
  const isCode = /\.(tsx?)$/.test(file)
  // A stylesheet has declarations, code has strings, and an .svg or .html file has both: attributes and <style>.
  const regions = isCss ? [CSS_VALUE] : isCode ? [STRING] : [CSS_VALUE, STRING]
  for (const pattern of regions)
    for (const region of source.matchAll(pattern))
      for (const match of region[0].matchAll(NAMED_WORD))
        colours.push({
          file,
          line: lineAt(source, region.index),
          text: match[0],
          kind: 'named colour',
        })

  const references = isCss ? CSS_REFERENCE : isCode ? CODE_REFERENCE : null
  if (references === null) continue
  for (const match of source.matchAll(references)) {
    const specifier = match[1] ?? match[2] ?? match[3] ?? ''
    const line = lineAt(source, match.index)
    if (isRelative(specifier) || specifier === '..') {
      if (leaves(file, specifier))
        leaks.push({ file, line, specifier, why: 'reaches outside the entry directory' })
    } else if (FORBIDDEN.test(specifier))
      leaks.push({ file, line, specifier, why: 'not part of the table contract' })
  }
}

// An .svg or .html file is read as both CSS and code, so one literal may be found twice.
const seen = new Set<string>()
const found = colours.filter((colour) => {
  const key = `${colour.file}:${colour.line}:${colour.kind}:${colour.text}`
  if (seen.has(key)) return false
  seen.add(key)
  return true
})

const result = {
  entry: name,
  size: { ownGzip: own.bytes, addsGzip: adds.bytes, ownFiles: own.files },
  colours: found,
  leaks,
}
const out = join(root, 'arena/scores', name)
mkdirSync(out, { recursive: true })
writeFileSync(join(out, 'static.json'), `${JSON.stringify(result, null, 2)}\n`)
console.log(
  `${name}: own code ${(own.bytes / 1024).toFixed(1)} kB gzip, adds ${(adds.bytes / 1024).toFixed(1)} kB gzip, ` +
    `${found.length} colour literal(s), ${leaks.length} import(s) outside the contract`,
)
