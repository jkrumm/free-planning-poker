/**
 * The pictures of the real room that open the articles: `make ui-shots STATES=result--` and `STATES=round--voting-9` write the
 * screenshots, `public/figures/<id>-light.webp` and `-dark.webp` are crops of them as WebP (docs/site-content.md, Figures). The
 * words of each are its alt text, `strings.article.figures`: a figure carries no caption, the guide's page has no bytes to spare.
 */
export const figureIds = ['split', 'agreement', 'result', 'voting'] as const
export type FigureId = (typeof figureIds)[number]

/** The size of each file, which holds the picture's box before it loads. */
export const figureSizes: Record<FigureId, { width: number; height: number }> = {
  split: { width: 1150, height: 700 },
  agreement: { width: 1150, height: 700 },
  result: { width: 350, height: 400 },
  voting: { width: 1150, height: 700 },
}

export const figureSrc = (id: FigureId, scheme: 'light' | 'dark') => `/figures/${id}-${scheme}.webp`

/** The picture of a figure as the cover of a card in `SitePostList`: both schemes, at its size. */
export const figureCover = (id: FigureId) => ({
  light: figureSrc(id, 'light'),
  dark: figureSrc(id, 'dark'),
  ...figureSizes[id],
})
