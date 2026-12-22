import { describe, expect, test } from 'bun:test'
import { headersFile, securityHeaders } from './headers.ts'

describe('headersFile', () => {
  test('beta sets noindex on every path', () => {
    expect(headersFile('beta').split('\n').slice(0, 1)).toEqual(['/*'])
    expect(headersFile('beta')).toContain('  X-Robots-Tag: noindex\n')
  })

  test('production sets noindex on the Markdown twins and llms.txt only', () => {
    const production = headersFile('production')
    expect(production.split('\n').filter((line) => line !== '' && !line.startsWith(' '))).toEqual([
      '/*',
      '/speculationrules.json',
      '/_astro/*',
      '/*.md',
      '/llms.txt',
    ])
    expect(production.split('/*.md')[1]).toContain('  X-Robots-Tag: noindex\n')
    expect(production.split('/llms.txt')[1]).toContain('  X-Robots-Tag: noindex\n')
    expect(production.split('/*.md')[0]).not.toContain('X-Robots-Tag')
  })

  test('both builds point every path at the speculation rules and serve them as such', () => {
    for (const target of ['beta', 'production'] as const) {
      const text = headersFile(target)
      expect(text.split('\n/speculationrules.json\n')[0]).toContain(
        '  Speculation-Rules: "/speculationrules.json"',
      )
      expect(text.split('\n/speculationrules.json\n')[1]).toContain(
        '  Content-Type: application/speculationrules+json\n',
      )
    }
  })

  test('both builds cache the hashed files under _astro for a year, immutable', () => {
    for (const target of ['beta', 'production'] as const)
      expect(headersFile(target).split('\n/_astro/*\n')[1]).toContain(
        '  Cache-Control: public, max-age=31536000, immutable\n',
      )
  })

  test('both carry every security header of the API route', () => {
    for (const target of ['beta', 'production'] as const)
      for (const [name, value] of Object.entries(securityHeaders))
        expect(headersFile(target)).toContain(`  ${name}: ${value}\n`)
  })
})
