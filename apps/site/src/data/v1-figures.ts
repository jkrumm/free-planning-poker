// Version 1's lifetime figures, as its own page at https://free-planning-poker.com showed them on `read`, and its latest
// release as the repository's releases page listed it on `released`'s day. Not the build's /api/stats snapshot, which
// counts version 9 rooms only.
export const v1Figures = {
  users: 20_450,
  estimations: 170_444,
  read: new Date('2026-12-11'),
  page: 'https://free-planning-poker.com',
  release: '8.5.0',
  released: new Date('2026-05-21'),
  releaseHref: 'https://github.com/jkrumm/free-planning-poker/releases/tag/8.5.0',
  host: 'github.com',
} as const
