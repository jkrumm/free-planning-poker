import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

/**
 * The project record's `about` block (project.yaml at the repository root): the one source of the product's line and
 * text, read by /llms.txt and the structured data. Found upwards from the working directory, as catalogue.ts does: the
 * build runs this module from a bundled chunk, so a path from this file would not do.
 */
function recordPath(): string {
  for (let dir = process.cwd(); ; dir = dirname(dir)) {
    const candidate = join(dir, 'project.yaml')
    if (existsSync(candidate)) return candidate
    if (dirname(dir) === dir) throw new Error('no project.yaml above the working directory')
  }
}

const record = Bun.YAML.parse(readFileSync(recordPath(), 'utf8')) as {
  about?: { line?: unknown; text?: unknown }
}
if (typeof record.about?.line !== 'string' || typeof record.about?.text !== 'string') {
  throw new Error('project.yaml: about needs a line and a text')
}

export const about = { line: record.about.line, text: record.about.text } as const

/** The product in two sentences: the line, then the text. */
export const aboutSummary = `${about.line} ${about.text}`
