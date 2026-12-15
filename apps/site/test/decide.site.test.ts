import { expect, test } from 'bun:test'
import { outputRoot, listFiles, readText, realOutputs } from './output.ts'

// The landing page's cards to decide on are one joined group. basalt-ui's ButtonGroup rules never reach the site's
// stylesheet (the site's profile may not import the part: basalt-ui issue_7307), so packages/table repeats them for
// .decide (table.module.css). The class is hashed, so the test follows it from the built markup into the built css.
test.each(realOutputs)(
  'the cards to decide on are fused by the stylesheet, build %s',
  async (output) => {
    const root = outputRoot(output)
    const html = await readText(root, 'index.html')
    const group =
      /<span class="([^"]+)"><span[^>]*>[^<]*<\/span><fieldset[^>]*data-testid="decide"/.exec(html)
    expect(group, 'the landing page draws the cards to decide on in a fieldset').not.toBeNull()
    const styles = await Promise.all(
      (await listFiles(root))
        .filter((file) => file.endsWith('.css'))
        .map((file) => readText(root, file)),
    )
    const css = styles.join('\n')
    const joined = new RegExp(
      `\\.${group![1]}>fieldset>:not\\(:first-child\\)\\{[^}]*border-start-start-radius:0`,
    )
    expect(css, 'the second button squares the corner it shares with the first').toMatch(joined)
  },
)
