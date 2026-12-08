/**
 * The floor of the table arena in the real room (docs/v9/UX.md, The table arena): at 30 seats the reveal keeps a median
 * frame of at most 20 ms with the CPU slowed four times, measured with the scorecard's code. The reveal arrives from the
 * server, as it does for everyone at the table.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { CONTAINERS } from '@fpp/table/scenarios'
import { measureFrames } from '../arena/frames.ts'
import { settle } from '../arena/support.ts'
import { expect, expectRevealed, test } from '../suite/room.ts'
import { OUT } from './inspect.ts'
import { scenario, stage } from './stage.ts'

for (const container of CONTAINERS.filter((candidate) => candidate.id !== 'wall')) {
  const phone = container.id === 'phone'
  // The phone's run is part of `--grep thumb` (thumb.e2e.ts), which holds the phone's room to its numbers.
  test(`${phone ? 'thumb: ' : ''}the reveal at 30 seats on the ${container.id}`, async ({
    room,
  }) => {
    const played = scenario('30-split-reveal')
    const set = await stage(room, played, {
      until: played.reveal!,
      contextOptions: {
        viewport: { width: container.width, height: container.height },
        ...(phone ? { isMobile: true, hasTouch: true } : {}),
      },
    })
    try {
      const { page } = set.viewer
      await expect(
        page
          .locator(
            '[data-testid=seat][data-state=voted], [data-testid=phone-felt] li[data-status=voted]',
          )
          .first(),
      ).toBeAttached()
      await settle(page)
      await page.exposeFunction('polishReveal', () =>
        set.operator.send('poker.reveal', { round: set.operator.round() }),
      )
      const times = await measureFrames(page, { call: 'polishReveal' })
      await expectRevealed(page)
      mkdirSync(OUT, { recursive: true })
      writeFileSync(join(OUT, `frames-${container.id}.json`), `${JSON.stringify(times)}\n`)
      console.log(`frames ${container.id}: ${JSON.stringify(times)}`)
      expect(times.median, 'median frame of the reveal, ms').toBeLessThanOrEqual(20)
    } finally {
      set.close()
    }
  })
}
