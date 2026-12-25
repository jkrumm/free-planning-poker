/**
 * The room app's build: assets under /_room/ with hashed names, the shell at dist/index.html. The API serves both
 * (docs/v9/ARCHITECTURE.md, Topology); the dev server answers /room* with the shell and hands /api to the API.
 */
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import { lingui } from '@lingui/vite-plugin'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { basalt } from 'basalt-ui/vite'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import { umamiScriptTags } from '@fpp/telemetry/umami-script'
import { buildTags, unblockStyles } from './scripts/shell-html.ts'

/**
 * Umami's two tags in the shell's head, from the build's public `FPP_UMAMI_WEBSITE_ID` and `FPP_UMAMI_DOMAINS`; no tag
 * when the id is unset, as in a self-hosted build. The same text the site renders (packages/telemetry).
 */
function umami(): Plugin {
  const tags = umamiScriptTags({
    websiteId: process.env.FPP_UMAMI_WEBSITE_ID,
    domains: process.env.FPP_UMAMI_DOMAINS,
  })
  return {
    name: 'umami-script',
    transformIndexHtml: (html) =>
      tags === '' ? html : html.replace('</head>', () => `${tags}</head>`),
  }
}

/** The commit the image is built from (`VITE_FPP_BUILD`, apps/api/Dockerfile), named in the shell alone. */
function buildName(): Plugin {
  return {
    name: 'build-name',
    transformIndexHtml: () => buildTags(process.env.VITE_FPP_BUILD),
  }
}

/** The build's stylesheet must not hold back the frame index.html draws (scripts/shell-html.ts). */
function unblockedStyles(): Plugin {
  return {
    name: 'unblocked-styles',
    apply: 'build',
    transformIndexHtml: { order: 'post', handler: unblockStyles },
  }
}

/** In the dev server a room address is the shell, as the API answers it in production. */
function shellForRooms(): Plugin {
  return {
    name: 'room-shell',
    configureServer: (server) =>
      void server.middlewares.use((request, _response, next) => {
        if (request.url !== undefined && /^\/room(\/|\?|$)/.test(request.url))
          request.url = '/_room/index.html'
        next()
      }),
  }
}

/** The factory's marks toolbar: one dev-only script tag in the shell (`apply: 'serve'`), none in the build. */
function marksToolbar(): Plugin {
  return {
    name: 'marks-toolbar',
    apply: 'serve',
    transformIndexHtml: () => [
      {
        tag: 'script',
        attrs: { src: '/marks/toolbar.js', 'data-repo': 'free-planning-poker' },
        injectTo: 'body',
      },
    ],
  }
}

export default defineConfig({
  base: '/_room/',
  plugins: [
    tanstackRouter({ target: 'react', autoCodeSplitting: true }),
    react(),
    tailwindcss(),
    basalt(),
    lingui({
      configPath: resolve(import.meta.dirname, '../../packages/i18n/lingui.config.ts'),
      macroTransform: true,
    }),
    babel({ presets: [reactCompilerPreset()] }),
    shellForRooms(),
    marksToolbar(),
    umami(),
    buildName(),
    unblockedStyles(),
  ],
  // basalt-ui too: Bun installs one copy per optional-peer set, and the room and packages/table can get different ones.
  resolve: { dedupe: ['react', 'react-dom', 'basalt-ui'] },
  server: {
    port: 7739,
    strictPort: true,
    // Dev only: the doors that front the dev server; Vite refuses any other Host.
    allowedHosts: ['.test', '.mini.jkrumm.com'],
    proxy: {
      '/api': { target: 'http://localhost:7740', ws: true },
      '/marks': 'http://127.0.0.1:7796',
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    manifest: true,
    // A chunk names the others by a key the shell's import map resolves to their files, so one changed chunk renames
    // itself and not every chunk that imports it. Experimental in Vite 8.4.
    chunkImportMap: true,
    // A .map beside each file and no comment that names it: no visitor's browser loads one, and a stack's frame is
    // read against `/_room/assets/<file>.map` of the build the record names.
    sourcemap: 'hidden',
    rolldownOptions: {
      // A small module that many parts share is one file, not one each: dozens of files under 1 kB compress badly and
      // cost a request apiece on the way to the first seat (scripts/budget.ts). The two thresholds trade the entry's
      // size against the first seat's: lower ones pull more into the entry. `popups` does the same for the menu, the
      // popover and the positioning under them, which the first seat draws all of.
      output: {
        codeSplitting: {
          groups: [
            // The number of parts that share a module moves with every chunk added: the menu joins `common`, and with it the
            // entry, at one share less, and at two more it is pulled in whole by `popups`.
            { name: 'common', minShareCount: 17, maxModuleSize: 8_000 },
            // The room's own rules and client, less what only the topic queue reads.
            {
              name: 'core',
              test: /packages\/(room-core|room-client)\/src\/(?!csv|paste|sim|bots)/,
            },
            {
              // What the join screen draws of the seat's parts, with the small modules on its way: its own file, so the name
              // field waits for none of the rest, and so the parts that became files of their own cost no extra requests.
              name: 'door',
              test: /basalt-ui\/dist\/(page\/heading|core\/(use-control|control-scope|clipboard|local-control))\.js|lucide-react\/dist\/esm\/(Icon|createLucideIcon|defaultAttributes|context|shared|icons\/lock\.)|src\/(features\/home\/(lookup|created|create-room)|shell\/(deferred|room-parts|role|use-poke|use-room-clock|use-door))|packages\/telemetry\/src\/(facade\.|names|otlp|scrub|funnel-registry\.)/,
              priority: 1,
            },
            // The parts of basalt-ui that every first seat draws: one file compresses to 12 kB less than their thirty.
            {
              name: 'seat',
              test: /basalt-ui\/dist\/(ui\/(card|menu|badge|meter|status|scroll-area|control-group|progress|popover)|core\/(card-menu|frame-head|info-hint|context-trigger|rich-tooltip|phase|retry-owner|focus-store|mark-focus)|page\/(bar-title|heading|panel-rail))\.js|lucide-react/,
            },
            // The table's table and layout modules as one file: apart they compress worse, and the first seat had no room left at 3.42.0.
            {
              name: 'table',
              test: /packages\/table\/src\/(table|layout)\b/,
            },
            {
              name: 'popups',
              test: /@base-ui\/react\/(menu|popover|floating-ui-react)\/|@floating-ui\/|useAnchorPositioning/,
            },
          ],
        },
      },
    },
  },
})
