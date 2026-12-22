import { describe, expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { docsPictures } from '../../scripts/docs-pictures.ts'
import manifest from '../data/docs-pictures.json'

const content = join(import.meta.dir, '../content/docs')
const images = join(import.meta.dir, '../../public/docs/img')
const sizes: Record<string, { width: number; height: number; phone?: object }> = manifest

const used = readdirSync(content, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.md'))
  .flatMap((file) =>
    [...readFileSync(join(content, file), 'utf8').matchAll(/<img\b[^>]*>/g)].map(([tag]) => ({
      file,
      name: /src="\/docs\/img\/([\w-]+)\.webp"/.exec(tag)?.[1] ?? tag,
      size: {
        width: Number(/width="(\d+)"/.exec(tag)?.[1]),
        height: Number(/height="(\d+)"/.exec(tag)?.[1]),
      },
    })),
  )
const names = [...new Set(used.map((image) => image.name))].toSorted()

describe('the pictures of the documentation', () => {
  test('every picture a page shows is one the script writes, and the other way round', () => {
    expect(names).toEqual(Object.keys(docsPictures).toSorted())
    expect(names).toEqual(Object.keys(sizes).toSorted())
  })

  test('every picture has a dark file, and its phone files where it has a phone case', () => {
    for (const name of names) {
      const stems = docsPictures[name]?.phone ? [name, `${name}-phone`] : [name]
      expect(Boolean(sizes[name]?.phone), name).toBe(stems.length === 2)
      for (const stem of stems)
        for (const file of [`${stem}.webp`, `${stem}-dark.webp`])
          expect(existsSync(join(images, file)), file).toBe(true)
    }
  })

  test('a page states the size of the file it shows', () => {
    for (const { file, name, size } of used) {
      const { width, height } = sizes[name]!
      expect(size, `${file}: ${name}`).toEqual({ width, height })
    }
  })
})
