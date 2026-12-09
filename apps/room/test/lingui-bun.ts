/**
 * Bun's side of what the Vite plugin does for the app: macros (`t`, `plural`, `msg`) are compiled in the files
 * of `apps/room/src`, and a `.po` catalogue loads as the compiled messages Lingui reads. Registered for every
 * `bun test` by the `preload` in `bunfig.toml`; a file without a macro is left alone and nothing is imported.
 * Both results are kept on disk (`lingui-cache.ts`): the unit tier gives each test file a fresh global, which
 * would load Babel and Lingui's compiler again in every one of them.
 */
import { plugin } from 'bun'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { cached, toolchainKey } from './lingui-cache.ts'

const MACRO = /from ['"]@lingui\/(?:core|react)\/macro['"]/
const ROOT = resolve(import.meta.dirname, '../../..')
const CONFIG = join(ROOT, 'packages/i18n/lingui.config.ts')
const CACHE = join(ROOT, 'node_modules/.cache/fpp-lingui')
const TOOLCHAIN = toolchainKey([
  join(ROOT, 'bun.lock'),
  CONFIG,
  // The config takes its languages from here.
  join(ROOT, 'packages/i18n/src/languages.ts'),
  import.meta.filename,
])

/** The macro compiles differently for production, and a test may set the mode. */
const buildMode = () => [process.env['NODE_ENV'] ?? '', process.env['BABEL_ENV'] ?? '']

plugin({
  name: 'lingui',
  setup(build) {
    build.onLoad({ filter: /apps\/room\/src\/.*\.tsx?$/ }, async ({ path }) => {
      const source = await Bun.file(path).text()
      if (!MACRO.test(source))
        return { contents: source, loader: path.endsWith('x') ? 'tsx' : 'ts' }
      const contents = await cached(CACHE, [TOOLCHAIN, ...buildMode(), path, source], async () => {
        const [{ transformSync }, { default: macro }, { getConfig }] = await Promise.all([
          import('@babel/core'),
          import('@lingui/babel-plugin-lingui-macro'),
          import('@lingui/conf'),
        ])
        const result = transformSync(source, {
          filename: path,
          babelrc: false,
          configFile: false,
          plugins: [[macro, { linguiConfig: getConfig({ configPath: CONFIG }) }]],
          parserOpts: { plugins: ['typescript', 'jsx'] },
        })
        return result?.code ?? source
      })
      return { contents, loader: 'tsx' }
    })

    build.onLoad({ filter: /packages\/i18n\/locales\/.*\.po$/ }, async ({ path }) => {
      // A catalogue's messages also come from the other languages of its directory (the fallbacks).
      const directory = dirname(path)
      const catalogues = readdirSync(directory)
        .filter((name) => name.endsWith('.po'))
        .toSorted()
        .map((name) => name + readFileSync(join(directory, name), 'utf8'))
      const contents = await cached(
        CACHE,
        [TOOLCHAIN, ...buildMode(), path, ...catalogues],
        async () => {
          const [{ getConfig }, { createCompiledCatalog, getCatalogForFile, getCatalogs }] =
            await Promise.all([import('@lingui/conf'), import('@lingui/cli/api')])
          const config = getConfig({ configPath: CONFIG })
          const found = getCatalogForFile(relative(config.rootDir, path), await getCatalogs(config))
          if (!found) throw new Error(`no catalogue matches ${path}`)
          const { messages } = await found.catalog.getTranslations(found.locale, {
            fallbackLocales: config.fallbackLocales,
            sourceLocale: config.sourceLocale,
          })
          const { source } = createCompiledCatalog(found.locale, messages, { namespace: 'es' })
          return source
        },
      )
      return { contents, loader: 'js' }
    })
  },
})
