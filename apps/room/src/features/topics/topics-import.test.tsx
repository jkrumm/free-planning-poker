import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { act as flush } from 'react'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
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
    // Writable as a browser's `files` is: basalt-ui's FileUpload hands the input its listed files.
    Object.defineProperty(input, 'files', { configurable: true, writable: true, value: [file] })
    input.dispatchEvent(new Event('change', { bubbles: true }))
    await file.text()
  })
  await world.advance(500)
}

describe('the topic queue (docs/v9/UX.md, Decks and facilitation: Topics)', () => {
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
