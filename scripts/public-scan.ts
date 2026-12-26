/**
 * The public scan, owned by basalt-config: its rules, their reasons and their tests live there.
 * A false positive is fixed in basalt-config and reached by a bump of its pin in package.json.
 *
 * usage: bun scripts/public-scan.ts [repo-dir]   (default: this repo)
 * Exit 1 lists `path:line: rule`; a matched value is never printed beyond its first four characters.
 */
import { join } from 'node:path'
import { main } from 'basalt-config/public-scan'

const argv = Bun.argv.slice(2)
process.exit(await main(argv.length > 0 ? argv : [join(import.meta.dir, '..')]))
