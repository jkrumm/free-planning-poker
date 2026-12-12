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
      '/*.md',
      '/llms.txt',
    ])
    expect(production.split('/*.md')[1]).toContain('  X-Robots-Tag: noindex\n')
    expect(production.split('/llms.txt')[1]).toContain('  X-Robots-Tag: noindex\n')
    expect(production.split('/*.md')[0]).not.toContain('X-Robots-Tag')
  })

  test('beta points every path at the speculation rules and serves them as such', () => {
    const beta = headersFile('beta')
    expect(beta.split('\n/speculationrules.json\n')[0]).toContain(
      '  Speculation-Rules: "/speculationrules.json"',
    )
    expect(beta.split('\n/speculationrules.json\n')[1]).toContain(
      '  Content-Type: application/speculationrules+json\n',
    )
    expect(headersFile('production')).not.toContain('Speculation-Rules')
  })

  test('both carry every security header of the API route', () => {
    for (const target of ['beta', 'production'] as const)
      for (const [name, value] of Object.entries(securityHeaders))
        expect(headersFile(target)).toContain(`  ${name}: ${value}\n`)
  })
})
