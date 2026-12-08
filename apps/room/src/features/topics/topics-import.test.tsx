import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { act as flush } from 'react'
import { registerDom, unregisterDom } from '../../../test/dom.ts'
import type { Tab } from '../../../test/helpers.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { createWorld } = await import('../../../test/harness.tsx')
const { seatedPair, names } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

/** Chooses a file in the panel's picker, as the system's dialog would. */
const choose = async (world: ReturnType<typeof createWorld>, seat: Tab, file: File) => {
  const input = seat.byId('topic-csv').querySelector<HTMLInputElement>('input[type="file"]')!
  await flush(async () => {
    Object.defineProperty(input, 'files', { configurable: true, value: [file] })
    input.dispatchEvent(new Event('change', { bubbles: true }))
    await file.text()
  })
  await world.advance(500)
}

describe('the topic queue (docs/v9/UX.md, Decks and facilitation: Topics)', () => {
  test('a file chosen while an add is on its way stays to be added', async () => {
    const { world, ann, ben } = await seatedPair(9)
    await choose(world, ann, new File(['Title\nFirst'], 'a.csv'))
    await flush(async () => ann.byId('csv-add').click())
    await choose(world, ann, new File(['Title\nSecond\nThird'], 'b.csv'))
    expect(names(ben)).toEqual(['Untitled topic', 'First'])
    expect(ann.byId('csv-preview').dataset['count']).toBe('2')
    await ann.unmount()
    await ben.unmount()
  })

  test('after a send that stopped halfway, adding again sends only the rest', async () => {
    const { world, ann, ben } = await seatedPair(8)
    // Long enough for three frames of ann's.
    const titles = Array.from({ length: 150 }, (_, index) => `${index} ${'x'.repeat(200)}`)
    await choose(world, ann, new File([`Title\n${titles.join('\n')}`], 'long.csv'))
    // While ann's first frame is on its way, ben takes most of the places: ann's second one is refused.
    await ben.type(ben.byId('topic-paste'), Array.from({ length: 100 }, () => 'Ben').join('\n'))
    await flush(async () => ann.byId('csv-add').click())
    await ben.submit(ben.byId('topic-paste'))
    await world.advance(2_000)
    const anns = () => names(ben).filter((name) => name !== 'Ben' && name !== 'Untitled topic')
    const first = anns().length
    expect(first).toBeGreaterThan(0)
    expect(first).toBeLessThan(titles.length)
    expect(ann.byId('csv-preview').dataset['count']).toBe(String(titles.length - first))
    await ann.click(ann.byId('csv-add'))
    expect(anns()).toEqual(titles.slice(0, anns().length))
    expect(anns().length).toBeGreaterThan(first)
    await ann.unmount()
    await ben.unmount()
  })

  test("a tracker's export is shown before it is added; a file that is none says why", async () => {
    const { world, ann, ben } = await seatedPair(6)
    await choose(world, ann, new File(['name,size\nlog.txt,3'], 'files.csv'))
    expect(ann.byId('csv-error').dataset['reason']).toBe('no_title')
    await choose(world, ann, new File(['Title'], 'notes.pdf'))
    expect(ann.byId('csv-error').dataset['reason']).toBe('type')

    const rows = Array.from(
      { length: 7 },
      (_, index) => `SHOP-${index + 1},${index},Item ${index + 1}`,
    )
    const csv = `Issue key,Issue id,Summary\n${rows.join('\n')}`
    await choose(world, ann, new File([csv], 'jira.csv'))
    expect(ann.byId('csv-preview').dataset['count']).toBe('7')
    expect(ann.allById('csv-line')).toHaveLength(5)
    expect(names(ben)).toEqual(['Untitled topic'])
    await ann.click(ann.byId('csv-cancel'))
    expect(ann.maybeById('csv-preview')).toBeNull()

    await choose(world, ann, new File([csv], 'jira.csv'))
    await ann.click(ann.byId('csv-add'))
    expect(names(ben)).toHaveLength(8)
    expect(ben.allById('topic-ref')[0]!.textContent).toBe('SHOP-1')
    expect(ann.maybeById('csv-preview')).toBeNull()
    await ann.unmount()
    await ben.unmount()
  })
})
