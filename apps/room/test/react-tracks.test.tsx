/**
 * No test pays for react-dom's performance tracks (scripts/test-no-react-tracks.ts). A react upgrade that decides by
 * something else than `console.timeStamp` fails here.
 */
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import { afterAll, beforeAll, expect, spyOn, test } from 'bun:test'

registerDom()

beforeAll(registerDom)
afterAll(unregisterDom)

test('rendering a component records no performance track', async () => {
  const [{ act }, { createRoot }] = await Promise.all([import('react'), import('react-dom/client')])
  const Part = ({ label }: { readonly label: string }) => <p>{label}</p>
  const root = createRoot(document.createElement('div'))
  const measure = spyOn(performance, 'measure')
  await act(async () => root.render(<Part label="first" />))
  await act(async () => root.render(<Part label="second" />))
  // react measures a re-render with changed props, and clears the entry at once: the calls are the cost
  expect(measure).not.toHaveBeenCalled()
  measure.mockRestore()
  await act(async () => root.unmount())
})
