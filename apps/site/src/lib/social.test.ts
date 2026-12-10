import { expect, test } from 'bun:test'
import { hasThumbnail, socialImagePath, thumbnailPaths } from './social.ts'

test('the image of a page sits under /og at its own path', () => {
  expect(socialImagePath('/')).toBe('/og/index.png')
  expect(socialImagePath('/guide')).toBe('/og/guide.png')
  expect(socialImagePath('/guide.html')).toBe('/og/guide.png')
  expect(socialImagePath('/glossary/spread/')).toBe('/og/glossary/spread.png')
  expect(socialImagePath('/404.html')).toBe('/og/404.png')
})

test('the guide, its pages, the posts and the comparisons have a picture for their cards, in both schemes', () => {
  for (const path of ['/guide', '/guides/decks', '/blog/a-post', '/vs/parabol'])
    expect(hasThumbnail(path), path).toBe(true)
  for (const path of ['/', '/guides', '/blog', '/glossary/spread', '/docs/rounds', '/about'])
    expect(hasThumbnail(path), path).toBe(false)
  expect(thumbnailPaths('/blog/a-post')).toEqual({
    light: '/og/blog/a-post-card.png',
    dark: '/og/blog/a-post-card-dark.png',
  })
})
