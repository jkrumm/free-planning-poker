import { SPECIAL_CARDS, type View } from '@fpp/room-core/types'
import { currentRound } from '@fpp/room-core/view'
import { dockHeight, feltFloor } from '@fpp/table/layout'
import { vars } from 'basalt-ui/core/cn'
import { ScrollArea } from 'basalt-ui/ui/scroll-area'
import { Suspense, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Drawn } from './drawn.tsx'
import { Table } from '../table-entry.ts'
import { useBoxSize } from './layout.ts'
import { useRoomContext } from './room-context.tsx'
import { SeatSwitch } from './seat-switch.tsx'
import type { Shared } from './table-stage.tsx'

/** The least height of a phone's felt that holds the invitation over its one seat; a lower box scrolls to the rest. */
export const WITH_CENTRE_PX = 432

/** The least height of the felt part that holds the view's players in a box this wide: with less, the felt scrolls. */
export const feltHeight = (view: View, width: number): number =>
  feltFloor(view.seats.filter((seat) => seat.role === 'player').length, width > 0 ? { width } : {})

/** The height of the dock part in a box this wide: from the deck alone, so it is the same in every phase. */
export const handHeight = (view: View, width: number): number =>
  dockHeight(width > 0 ? width : 360, currentRound(view).deck.cards.length + SPECIAL_CARDS.length)

/**
 * The felt fills the box the phone frame leaves between the strip and the dock, and scrolls inside it once the players
 * need more height than that; the hand stands in the dock, at a height only the deck sets.
 */
export function PhoneTable(props: {
  readonly table: Shared | null
  readonly slot: HTMLElement | null
}) {
  const box = useRef<HTMLDivElement>(null)
  const felt = useRef<HTMLDivElement>(null)
  const boxHeight = useBoxSize(box).height
  const { width } = useBoxSize(felt)
  const { table, slot } = props
  const { openPanel } = useRoomContext()
  const height = Math.max(
    boxHeight,
    table === null ? 0 : feltHeight(table.view, width),
    table?.center === undefined ? 0 : WITH_CENTRE_PX,
  )
  return (
    <>
      <div ref={box} className="absolute inset-0 flex flex-col">
        <ScrollArea className="max-h-full overscroll-contain">
          <div
            ref={felt}
            data-testid="table"
            tabIndex={-1}
            style={vars({ '--felt-h': `${height}px` })}
            className="h-(--felt-h) rounded-inset focus-ring"
          >
            {table === null ? null : (
              <Suspense fallback={null}>
                <Table {...table} part="felt" hostCounts hostReveals size={{ width, height }} />
                <Drawn />
              </Suspense>
            )}
          </div>
        </ScrollArea>
      </div>
      {slot === null || table === null
        ? null
        : createPortal(<Hand table={table} onResults={() => openPanel('result')} />, slot)}
    </>
  )
}

/** Under this width the reactions' row holds the switch's icon without its word. */
const NARROW_HAND_PX = 340

export function Hand(props: {
  readonly table: Shared
  /** A phone's dock opens the result, which stands in the Room sheet there. */
  readonly onResults?: () => void
}) {
  const box = useRef<HTMLDivElement>(null)
  const { width } = useBoxSize(box)
  const height = handHeight(props.table.view, width)
  return (
    <div ref={box} style={vars({ '--hand-h': `${height}px` })} className="h-(--hand-h) w-full">
      <Suspense fallback={null}>
        <Table
          {...props.table}
          part="dock"
          size={{ width, height }}
          {...(props.onResults === undefined ? {} : { onResults: props.onResults })}
          seatSwitch={<SeatSwitch narrow={width > 0 && width < NARROW_HAND_PX} />}
        />
      </Suspense>
    </div>
  )
}
