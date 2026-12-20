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
    rolldownOptions: {
      // A small module that many parts share is one file, not one each: dozens of files under 1 kB compress badly and
      // cost a request apiece on the way to the first seat (scripts/budget.ts). The two thresholds trade the entry's
      // size against the first seat's: lower ones pull more into the entry. `popups` does the same for the menu, the
      // popover and the positioning under them, which the first seat draws all of.
      output: {
        codeSplitting: {
          groups: [
            { name: 'common', minShareCount: 15, maxModuleSize: 8_000 },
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
