import { expect, test } from 'bun:test'
import { Window } from 'happy-dom'
import { buildOf } from '../src/boot.ts'
import { buildTags, unblockStyles } from './shell-html.ts'

const link = '<link rel="stylesheet" crossorigin href="/_room/assets/index.css">'

test('the stylesheet moves from the head to the end of the body, so what stands before it is painted', () => {
  const html = `<head>\n    ${link}\n  </head>\n  <body>\n    <div id="root">frame</div>\n  </body>`
  const moved = unblockStyles(html)
  expect(moved.indexOf(link)).toBeGreaterThan(moved.indexOf('id="root"'))
  expect(moved.indexOf(link)).toBeLessThan(moved.indexOf('</body>'))
  expect(moved.split(link)).toHaveLength(2)
})

/** What the app reads from a page whose head holds the tags of this build. */
function buildRead(build: string | undefined): string | undefined {
  const { document } = new Window()
  for (const { tag, attrs = {} } of buildTags(build)) {
    const element = document.createElement(tag)
    for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, String(value))
    document.head.append(element)
  }
  return buildOf(document as unknown as Document)
}

test('the shell names the commit it was built from, and the app reads it there', () => {
  expect(buildRead('0ae1850')).toBe('0ae1850')
})

test('a build without a commit writes no tag, and the app reads none', () => {
  expect(buildTags(undefined)).toEqual([])
  expect(buildTags('')).toEqual([])
  expect(buildRead(undefined)).toBeUndefined()
})
