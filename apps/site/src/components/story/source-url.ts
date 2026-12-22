const REPOSITORY = 'https://github.com/jkrumm/free-planning-poker'

/** A file or folder of the repository on GitHub. */
export const sourceUrl = (path: string) =>
  `${REPOSITORY}/${/\.\w+$/.test(path) ? 'blob' : 'tree'}/master/${path}`
