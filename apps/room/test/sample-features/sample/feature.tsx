/**
 * A feature as a row adds one: this directory and its line in ../index.ts. Each part shows an element with an id of its
 * own, so the test sees where the shell put it. Its labels are plain message descriptors: the test files are not
 * compiled with Lingui's macros.
 */
import { defineFeature } from '../../../src/shell/feature.ts'
import { useRoomContext } from '../../../src/shell/room-context.tsx'

const label = (id: string, message: string) => ({ id, message })

function SampleCenter() {
  const { openPanel } = useRoomContext()
  return <button type="button" data-testid="sample-center" onClick={() => openPanel('sample')} />
}

export const feature = defineFeature({
  id: 'sample',
  header: [{ slot: 'invite', order: 1, Item: () => <span data-testid="sample-header" /> }],
  panel: {
    title: label('sample.panel', 'Sample panel'),
    order: 99,
    Panel: () => <span data-testid="sample-panel" />,
  },
  settings: {
    title: label('sample.settings', 'Sample settings'),
    order: 99,
    Section: () => <span data-testid="sample-section" />,
  },
  screens: { kicked: () => <span data-testid="sample-screen" /> },
  dock: { order: 99, Dock: () => <span data-testid="sample-dock" /> },
  // Opens the panel, as a feature with a panel the rail has no icon for does below 700 px.
  center: SampleCenter,
  route: { path: 'sample', Page: () => <span data-testid="sample-page" /> },
  commands: [
    {
      id: 'ping',
      label: label('sample.ping', 'Ping the sample'),
      run: (room) => room.announce('sample pinged'),
    },
  ],
})

/** Reads the room as every feature does, so a broken context fails here too. */
export function SampleSeat() {
  const { self } = useRoomContext()
  return <span data-testid="sample-seat" data-seat={self?.index} />
}
