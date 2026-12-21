import { expect, test } from 'bun:test'
import { listFiles, outputRoot, readText } from './output.ts'

// The footer's stack line (base.astro, strings.en.ts stack): every production page names both projects with their links.
test('every production page links Basalt UI and RollHook in its footer', async () => {
  const root = outputRoot('production')
  const pages = (await listFiles(root)).filter((file) => file.endsWith('.html'))
  expect(pages.length).toBeGreaterThan(0)
  for (const page of pages) {
    const html = await readText(root, page)
    expect(html, page).toContain('href="https://basalt-ui.com"')
    expect(html, page).toContain('href="https://rollhook.com"')
  }
})
