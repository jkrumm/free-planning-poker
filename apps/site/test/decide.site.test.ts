import { expect, test } from 'bun:test'
import { outputRoot, listFiles, readText, realOutputs } from './output.ts'

// The cards to decide on are one joined group. basalt-ui's ButtonGroup rules never reach the site's stylesheet (the
// site's profile may not import the part: basalt-ui issue_7307), so packages/table repeats them for .decide
// (table.module.css). The landing page's games draw them only once a round is revealed; challenger A at /lab/a (beta
// only) still draws them in its HTML, so there the test follows the hashed class from the markup into the css.
const styles = async (root: string) =>
  (
    await Promise.all(
      (await listFiles(root))
        .filter((file) => file.endsWith('.css'))
        .map((file) => readText(root, file)),
    )
  ).join('\n')

const fused = (name: string) =>
  new RegExp(`\\.${name}>fieldset>:not\\(:first-child\\)\\{[^}]*border-start-start-radius:0`)

test.each(realOutputs)(
  'the cards to decide on are fused by the stylesheet, build %s',
  async (output) => {
    expect(await styles(outputRoot(output))).toMatch(fused('[\\w-]+'))
  },
)

test('the fieldset the table draws stands in the class the stylesheet fuses', async () => {
  const root = outputRoot('beta')
  const html = await readText(root, 'lab/a.html')
  const group =
    /<span class="([^"]+)"><span[^>]*>[^<]*<\/span><fieldset[^>]*data-testid="decide"/.exec(html)
  expect(group, '/lab/a draws the cards to decide on in a fieldset').not.toBeNull()
  expect(
    await styles(root),
    'the second button squares the corner it shares with the first',
  ).toMatch(fused(group![1]!))
})
