/**
 * Rebuilds e2e/parity/urls.json, the paths v1 serves to the public: the union of v1's sitemap and of the pages under
 * v1's apps/web/src/pages that are no API route, no room route and no framework file (/analytics is a page although the
 * sitemap omits it). v1 is read from `origin/v1`, never checked out.
 *
 * usage: bun e2e/parity/urls.ts
 */
const PAGES = 'apps/web/src/pages/'
/** `api/` and `room/` are no public pages; `_app`, `_document` and the error page are the framework's. */
const NOT_A_PAGE = /^(?:api\/|room\/|_|404\.|500\.)/

export function v1Paths(sitemap: string, pageFiles: readonly string[]): string[] {
  const listed = [...sitemap.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(
    ([, address]) => new URL(address!).pathname,
  )
  const built = pageFiles
    .filter((file) => file.startsWith(PAGES))
    .map((file) => file.slice(PAGES.length))
    .filter((file) => /\.tsx?$/.test(file) && !NOT_A_PAGE.test(file))
    .map((file) => `/${file.replace(/\.tsx?$/, '').replace(/(?:^|\/)index$/, '')}`)
  return [...new Set([...listed, ...built])].toSorted()
}

const git = async (...args: string[]) => {
  const child = Bun.spawn(['git', ...args], { stdout: 'pipe', stderr: 'inherit' })
  const [out, code] = await Promise.all([new Response(child.stdout).text(), child.exited])
  if (code !== 0) throw new Error(`git ${args.join(' ')} exited ${code}`)
  return out
}

if (import.meta.main) {
  const sitemap = await git('show', 'origin/v1:apps/web/public/sitemap.xml')
  const files = await git('ls-tree', '-r', '--name-only', 'origin/v1', PAGES)
  const paths = v1Paths(sitemap, files.split('\n').filter(Boolean))
  await Bun.write(new URL('urls.json', import.meta.url), `${JSON.stringify(paths, null, 2)}\n`)
  console.log(paths.join('\n'))
}
