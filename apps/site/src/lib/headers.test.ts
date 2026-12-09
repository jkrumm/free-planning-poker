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

  test('both carry every security header of the API route', () => {
    for (const target of ['beta', 'production'] as const)
      for (const [name, value] of Object.entries(securityHeaders))
        expect(headersFile(target)).toContain(`  ${name}: ${value}\n`)
  })
})
