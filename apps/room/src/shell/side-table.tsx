import { currentRound } from '@fpp/room-core/view'
import { RESULT_COLUMN_PX } from '@fpp/table/layout'
import { vars } from 'basalt-ui/core/cn'
import { Suspense, useRef } from 'react'
import { Table } from '../table-entry.ts'
import { Drawn } from './drawn.tsx'
import { useBoxSize } from './layout.ts'
import { feltHeight, Hand, WITH_CENTRE_PX } from './phone-table.tsx'
import type { Shared } from './table-stage.tsx'

/** The least height of the felt: the seats of a room of nine at the largest step (packages/table, layout.ts). */
const FELT_MIN_PX = 360

/**
 * The table on a tablet on its side, where the box is too narrow for the table's wide layout and wide enough for the
 * result to stand beside it: the felt standing with its hand under it, as the phone has them, and the result card in a
 * column at the end, while people vote (who has and who has not) as after the reveal. The felt is as high as nine seats need, or more seats if there are more, so the round bar under it is within a thumb of
 * the hand (the phone frame's parts, mounted in the page's flow).
 */
export function SideTable(props: { readonly table: Shared | null }) {
  const { table } = props
  const column = useRef<HTMLDivElement>(null)
  const { width } = useBoxSize(column)
  const aside = useRef<HTMLDivElement>(null)
  const size = useBoxSize(aside)
  const revealed = table !== null && currentRound(table.view).state === 'revealed'
  // A centre (the invitation over a lone seat) needs what it needs on a phone.
  const centre = table?.center === undefined ? 0 : WITH_CENTRE_PX
  const height = table === null ? 0 : Math.max(FELT_MIN_PX, centre, feltHeight(table.view, width))
  return (
    <div
      className="flex items-start gap-4"
      style={vars({ '--result-w': `${RESULT_COLUMN_PX}px`, '--felt-h': `${height}px` })}
    >
      <div ref={column} className="flex min-w-0 flex-1 flex-col">
        {/* The felt's box: Escape in the rail's panel gives focus back here (panel-rail/rail-panel.tsx). */}
        <div data-testid="table" tabIndex={-1} className="h-(--felt-h) rounded-inset focus-ring">
          {table === null ? null : (
            <Suspense fallback={null}>
              <Table {...table} part="felt" size={{ width, height }} />
              <Drawn />
            </Suspense>
          )}
        </div>
        {table === null ? null : <Hand table={table} />}
      </div>
      <div ref={aside} data-testid="table-result" className="w-(--result-w) shrink-0">
        {table === null ? null : (
          <Suspense fallback={null}>
            {/* The card stands here while people vote too; the suite's id means the revealed votes alone. */}
            <div data-testid={revealed ? 'result' : undefined}>
              <Table {...table} part="result" size={size} />
            </div>
          </Suspense>
        )}
      </div>
    </div>
  )
}
