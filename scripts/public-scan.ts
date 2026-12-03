/**
 * The public scan: this repo is public, so no tracked file may hold an address, an internal
 * hostname, a token or a secret reference. It knows shapes only. A list of names to refuse would
 * itself publish them.
 *
 * usage: bun scripts/public-scan.ts [repo-dir]   (default: this repo)
 * Exit 1 lists `path:line: rule`; a matched value is never printed beyond its first four characters.
 */
import { lstat } from 'node:fs/promises'
import { join, resolve } from 'node:path'

export type Finding = { path: string; line: number; rule: string; match: string }

const IPV4 = /(?<![\w.])(?:\d{1,3}\.){3}\d{1,3}(?![\w]|\.\d)/g
/** Loopback, the unspecified address and the three documentation ranges (RFC 5737). */
const HARMLESS_IPV4 = /^(?:127\.|0\.0\.0\.0$|192\.0\.2\.|198\.51\.100\.|203\.0\.113\.)/

const RULES: Array<{ rule: string; pattern: RegExp }> = [
  { rule: 'tailnet-host', pattern: /(?<![\w-])(?:[a-z0-9-]+\.)+ts\.net(?![\w-])/gi },
  { rule: 'internal-host', pattern: /(?<![\w-])(?:[a-z0-9-]+\.)+home\.arpa(?![\w-])/gi },
  // `.local`, `.lan` and `.internal` are also file and property names: only a URL, a login or a
  // port makes them a host.
  {
    rule: 'internal-host',
    pattern:
      /(?:(?<=\/\/|@)(?:[a-z0-9-]+\.)+(?:local|lan|internal)(?![\w.-])|(?<![\w./-])(?:[a-z0-9-]+\.)+(?:local|lan|internal):\d{2,5}(?!\d))/gi,
  },
  { rule: 'token:npm', pattern: /\bnpm_[A-Za-z0-9]{30,}/g },
  {
    rule: 'token:github',
    pattern: /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})/g,
  },
  { rule: 'token:sk', pattern: /\bsk-(?=[A-Za-z0-9_-]*\d)[A-Za-z0-9_-]{20,}/g },
  { rule: 'token:slack', pattern: /\bxox[abposr]-[A-Za-z0-9-]{10,}/g },
  { rule: 'token:aws', pattern: /\bAKIA[0-9A-Z]{16}\b/g },
  { rule: 'token:pem', pattern: /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/g },
  { rule: 'token:jwt', pattern: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]*/g },
  // A long value with letters and digits, given to a name that says it is secret, by `:`, `=` or one
  // of make's `:=`, `::=`, `:::=`, `?=` and `+=`.
  {
    rule: 'token:assigned-secret',
    pattern:
      /(?:key|token|secret|password|passwd)[A-Za-z0-9_]*["']?\s*(?:(?::{1,3}|[?+])?=|:)\s*["']?(?=[A-Za-z0-9+/_=-]*\d)(?=[A-Za-z0-9+/_=-]*[A-Za-z])[A-Za-z0-9+/_=-]{24,}/gi,
  },
  { rule: 'op-reference', pattern: /\bop:\/\/[\w$<{-]/g },
]

export function scanText(path: string, text: string): Finding[] {
  const findings: Finding[] = []
  for (const [index, content] of text.split('\n').entries()) {
    const add = (rule: string, match: string) =>
      findings.push({ path, line: index + 1, rule, match: `${match.slice(0, 4)}…` })
    for (const [address] of content.matchAll(IPV4)) {
      const valid = address.split('.').every((octet) => Number(octet) <= 255)
      if (valid && !HARMLESS_IPV4.test(address)) add('ipv4', address)
    }
    for (const { rule, pattern } of RULES) {
      for (const [match] of content.matchAll(pattern)) add(rule, match)
    }
  }
  return findings
}

async function trackedFiles(root: string): Promise<string[]> {
  const child = Bun.spawn(['git', 'ls-files', '-z'], { cwd: root, stdout: 'pipe', stderr: 'pipe' })
  const [stdout, stderr, code] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ])
  if (code !== 0) throw new Error(`git ls-files exited ${code}: ${stderr.trim()}`)
  return stdout.split('\0').filter(Boolean)
}

/** For a path that is tracked and no longer on disk; any other failure stays one. */
function absent(error: unknown): undefined {
  if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return undefined
  throw error
}

/** Git's rule: a file is binary when a NUL byte is in its first 8000 bytes. */
const BINARY_PROBE_BYTES = 8000

/** Every finding in the tracked text files of the repository at `root`. */
async function scanRepo(root: string): Promise<Finding[]> {
  const paths = await trackedFiles(root)
  if (paths.length === 0) throw new Error(`${root}: no tracked file to scan`)
  const findings = await Promise.all(
    paths.map(async (path) => {
      const full = join(root, path)
      // A link's target is tracked on its own; a file deleted and not yet staged has no content.
      const stats = await lstat(full).catch(absent)
      if (stats?.isFile() !== true) return []
      const bytes = await Bun.file(full).bytes()
      if (bytes.subarray(0, BINARY_PROBE_BYTES).includes(0)) return []
      return scanText(path, new TextDecoder().decode(bytes))
    }),
  )
  return findings.flat()
}

/** The command line: prints the verdict and returns the exit code. */
export async function main(argv: string[]): Promise<number> {
  try {
    const findings = await scanRepo(resolve(argv[0] ?? join(import.meta.dir, '..')))
    if (findings.length === 0) {
      console.log('public scan: no finding in the tracked files')
      return 0
    }
    for (const { path, line, rule, match } of findings) {
      console.error(`${path}:${line}: ${rule} (${match})`)
    }
    console.error(`public scan: ${findings.length} finding(s)`)
    return 1
  } catch (error) {
    console.error(`public scan failed: ${error instanceof Error ? error.message : String(error)}`)
    return 1
  }
}

if (import.meta.main) process.exit(await main(Bun.argv.slice(2)))
