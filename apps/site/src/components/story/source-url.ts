/** A file or folder of the repository on GitHub. Apart from words.ts, which an island loads: the site's strings stay out of it. */
import { strings } from '../../strings.en.ts'

export const sourceUrl = (path: string) =>
  `${strings.repository.href}/${/\.\w+$/.test(path) ? 'blob' : 'tree'}/master/${path}`
