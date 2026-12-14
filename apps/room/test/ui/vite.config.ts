/**
 * The harness page, built by the app's own Vite config so a screen is compiled as the shipped app compiles it
 * (Tailwind, basalt-ui, Lingui, the React Compiler). Run from apps/room: `vite build -c test/ui/vite.config.ts`.
 */
import { resolve } from 'node:path'
import { defineConfig, mergeConfig } from 'vite'
import app from '../../vite.config.ts'

export default mergeConfig(
  app,
  defineConfig({
    base: '/',
    // The header's mark is the site's file, served beside the room at one origin.
    publicDir: resolve(import.meta.dirname, '../../../site/public'),
    build: {
      outDir: 'test/ui/dist',
      rollupOptions: { input: resolve(import.meta.dirname, 'index.html') },
    },
  }),
)
