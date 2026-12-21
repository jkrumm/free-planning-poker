import { expect, test } from 'bun:test'
import { outputRoot, listFiles, readText, realOutputs } from './output.ts'

// The cards to decide on are one joined group: basalt-ui's ButtonGroup, which packages/table renders. The site imports no
// ButtonGroup itself, so its rules reach the stylesheet only because basaltAstro() reads the subpaths a workspace library
// imports; this fails if the group's fuse rule drops out of the build.
const styles = async (root: string) =>
  (
    await Promise.all(
      (await listFiles(root))
        .filter((file) => file.endsWith('.css'))
        .map((file) => readText(root, file)),
    )
  ).join('\n')

const fused =
  /\.\\\[\\&\\>\\\*\\:not\\\(\\:first-child\\\)\\\]\\:rounded-s-none>:not\(:first-child\)\{[^}]*border-start-start-radius:0/

test.each(realOutputs)(
  'the cards to decide on are fused by the stylesheet, build %s',
  async (output) => {
    expect(await styles(outputRoot(output))).toMatch(fused)
  },
)
