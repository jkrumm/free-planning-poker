import { describe, expect, test } from 'bun:test'
import { islands } from './output.ts'

// The landing page's Spotlight island holds the result shot's and the phone's islands.
const spotlight = [
  '<astro-island uid="outer"><p>before</p>',
  '<astro-island uid="shot"><b>shot</b></astro-island>',
  '<p>between</p>',
  '<astro-island uid="game"><i>game</i></astro-island>',
  '<template>after</template></astro-island>',
].join('')

describe('the islands of a page', () => {
  test('each runs to its own closing tag, in the order they open', () => {
    const found = islands(`<main>${spotlight}<astro-island uid="next"></astro-island></main>`)
    expect(found).toEqual([
      spotlight,
      '<astro-island uid="shot"><b>shot</b></astro-island>',
      '<astro-island uid="game"><i>game</i></astro-island>',
      '<astro-island uid="next"></astro-island>',
    ])
  })
})
