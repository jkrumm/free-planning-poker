import { expect, test } from 'bun:test'
import { outputRoot, listFiles, readText, realOutputs } from './output.ts'

// The cards to decide on are one joined group. basalt-ui's ButtonGroup rules never reach the site's stylesheet (the
// site's profile may not import the part: basalt-ui issue_7307), so packages/table repeats them for .decide
// (table.module.css). The landing page's games draw them only once a round is revealed, and the class is hashed, so the
// test looks for the rule in the built css.
test.each(realOutputs)(
  'the cards to decide on are fused by the stylesheet, build %s',
  async (output) => {
    const root = outputRoot(output)
    const styles = await Promise.all(
      (await listFiles(root))
        .filter((file) => file.endsWith('.css'))
        .map((file) => readText(root, file)),
    )
    expect(
      styles.join('\n'),
      'the second button squares the corner it shares with the first',
    ).toMatch(/\.[\w-]+>fieldset>:not\(:first-child\)\{[^}]*border-start-start-radius:0/)
  },
)
