import { expect, test } from 'bun:test'
import { outputRoot, listFiles, readText, realOutputs } from './output.ts'

// The cards to decide on are one joined group. basalt-ui's ButtonGroup rules never reach the site's stylesheet (the
// site's profile may not import the part: basalt-ui issue_7307), so packages/table repeats them for .decide
// (table.module.css). No page draws the group in its HTML now: the landing page's games draw it only once a round is
// revealed, and challenger A at /lab/a, which drew it, is gone. A lab slot that draws it adds a test that follows the
// hashed class from its markup into the css.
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
