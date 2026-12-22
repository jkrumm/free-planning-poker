import { expect, test } from 'bun:test'
import { pageToc } from './toc.ts'

const heading = (slug: string, depth = 2) => ({ depth, slug, text: slug.toUpperCase() })

test('lists the h2 of a page with four or more', () => {
  expect(
    pageToc([heading('a'), heading('b'), heading('deep', 3), heading('c'), heading('d')])?.map(
      (entry) => entry.id,
    ),
  ).toEqual(['a', 'b', 'c', 'd'])
})

test('gives a short page no list', () => {
  expect(pageToc([heading('a'), heading('b'), heading('c'), heading('deep', 3)])).toBeUndefined()
})
