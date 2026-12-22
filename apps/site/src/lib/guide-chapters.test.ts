import { describe, expect, test } from 'bun:test'
import {
  formerAnchorsOf,
  formerGuideAnchors,
  guideChapters,
  guideLists,
  guideRows,
  guideSteps,
  withHeadingIds,
} from './guide-chapters.ts'

const html = `<p>Before any chapter.</p>
<h2 id="one"><a href="#one">One</a></h2>
<p>First text.</p>
<!-- stage:a -->
<p>Second text.</p>
<h3 id="step">A step</h3>
<p>What it says.</p>
<!-- stage:b -->
<p>The last line.</p>
<h2 id="two">Two</h2>
<p>No stage.</p>`

describe('the chapters of the guide', () => {
  test('are its h2, each part with the stage that closes it and the line it ends in', () => {
    expect(guideChapters(html)).toEqual([
      {
        id: 'one',
        title: 'One',
        parts: [
          { stage: 'a', html: '<p>First text.</p>' },
          {
            stage: 'b',
            html: '<p>Second text.</p>\n<h3 id="step">A step</h3>\n<p>What it says.</p>',
          },
        ],
        end: '<p>The last line.</p>',
      },
      { id: 'two', title: 'Two', parts: [], end: '<p>No stage.</p>' },
    ])
  })

  test('a part gives its h3 with the text under each', () => {
    expect(guideSteps(guideChapters(html)[0]!.parts[1]!.html)).toEqual({
      before: '<p>Second text.</p>',
      steps: [{ id: 'step', title: 'A step', html: '<p>What it says.</p>' }],
    })
  })

  test('a table gives its rows and a sheet its lists', () => {
    expect(
      guideRows(
        '<table><tr><th>Hear</th><th>Do</th></tr><tr><td>a</td><td><em>b</em></td></tr></table>',
      ),
    ).toEqual([
      ['Hear', 'Do'],
      ['a', '<em>b</em>'],
    ])
    expect(
      guideLists('<p><strong>Before</strong></p>\n<ul>\n<li>One</li>\n<li>Two</li>\n</ul>'),
    ).toEqual([{ title: 'Before', items: ['One', 'Two'] }])
  })
})

test('a former heading that kept its id needs no second anchor', () => {
  expect(formerAnchorsOf('how-a-round-runs')).toEqual(['a-planning-poker-round-step-by-step'])
  expect(formerAnchorsOf('sources')).toEqual([])
  expect(Object.keys(formerGuideAnchors)).toHaveLength(10)
})

describe('the ids of a translated guide', () => {
  const english = [
    { depth: 2, slug: 'try-a-round' },
    { depth: 3, slug: 'one-outlier' },
    { depth: 4, slug: 'ignored' },
  ]

  test('are the English ones, in order', () => {
    expect(
      withHeadingIds('<h2 id="eine-runde">Eine</h2><h3 class="a" id="x">Zwei</h3>', english),
    ).toBe('<h2 id="try-a-round">Eine</h2><h3 class="a" id="one-outlier">Zwei</h3>')
  })

  test('refuse a heading that is missing or on another level', () => {
    expect(() => withHeadingIds('<h2 id="a">a</h2>', english)).toThrow('1 headings')
    expect(() => withHeadingIds('<h2 id="a">a</h2><h2 id="b">b</h2>', english)).toThrow('heading 2')
  })
})
