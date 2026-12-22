import { expect, test } from 'bun:test'
import { unblockStyles } from './shell-html.ts'

const link = '<link rel="stylesheet" crossorigin href="/_room/assets/index.css">'

test('the stylesheet moves from the head to the end of the body, so what stands before it is painted', () => {
  const html = `<head>\n    ${link}\n  </head>\n  <body>\n    <div id="root">frame</div>\n  </body>`
  const moved = unblockStyles(html)
  expect(moved.indexOf(link)).toBeGreaterThan(moved.indexOf('id="root"'))
  expect(moved.indexOf(link)).toBeLessThan(moved.indexOf('</body>'))
  expect(moved.split(link)).toHaveLength(2)
})
