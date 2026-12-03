import { fileURLToPath } from 'node:url'

// The root the content loader reads (content.config.ts); the tests point it at test/fixtures/content.
export const contentRoot = process.env.FPP_SITE_CONTENT ?? './src/content'

// The pillar guide (/guide) is the same in every build, the fixture builds included, so it does not follow contentRoot.
// Absolute: the sitemap reads it from the repository root in the tests and from apps/site in a build.
// The yearly figures page (/data) is one entry, the same in every build, as the pillar is: src/content/report/data.md.
export const reportRoot = fileURLToPath(new URL('../content/report', import.meta.url))

export const pillarRoot = fileURLToPath(new URL('../content/pillar', import.meta.url))
