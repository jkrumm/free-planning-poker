/**
 * The table in small, for the pages before a seat (the room's join screen, the tiles of `/room`): the same felt in the
 * same rail, one card face down for each person inside and an outline where nobody sits. A picture: it is hidden from a
 * screen reader, and what stands beside or on it says the number. It imports nothing of the table itself, so a page
 * that shows it loads none of the game.
 */
import { cn, vars } from 'basalt-ui/core/cn'
import { type ReactNode, useId } from 'react'
import { BOX, fillOrder, type Place, placesOf, RAIL } from './small-places.ts'
import styles from './small.module.css'

/** Cards after this one land together: an arrival is over in under half a second, however many sit there. */
const LAST_BEAT = 8

export type SmallTableProps = {
  /** The people inside, a card for each. */
  readonly people: number
  /** The viewer's own place at the bottom: the name on its plate, and whether their card lies there. */
  readonly own?: { readonly plate: string; readonly seated: boolean }
  /** Nobody can sit here now: the felt steps back. */
  readonly dimmed?: boolean
  /** What stands in the middle of the felt, in the table's chalk. */
  readonly children?: ReactNode
  /** Layout only. */
  readonly className?: string
}

function Card(props: {
  readonly at: Place
  readonly width: number
  readonly height: number
  readonly order: number
  readonly own?: boolean
}) {
  const { at, width, height } = props
  const border = width * 0.09
  const medal = width * 0.34
  return (
    <g transform={`translate(${at.x} ${at.y})`}>
      <g
        className={cn(styles.card, props.own && styles.ownCard)}
        style={vars({ '--beat': `${Math.min(props.order, LAST_BEAT)}` })}
      >
        <rect
          className={styles.shadow}
          x={-width / 2}
          y={-height / 2 + width * 0.08}
          width={width}
          height={height}
          rx={width * 0.14}
        />
        <rect
          className={styles.edge}
          x={-width / 2}
          y={-height / 2}
          width={width}
          height={height}
          rx={width * 0.14}
        />
        <rect
          className={styles.back}
          x={-width / 2 + border}
          y={-height / 2 + border}
          width={width - 2 * border}
          height={height - 2 * border}
          rx={width * 0.08}
        />
        <rect
          className={styles.medal}
          x={-medal / 2}
          y={-medal / 2}
          width={medal}
          height={medal}
          transform="rotate(45)"
        />
      </g>
    </g>
  )
}

export function SmallTable(props: SmallTableProps) {
  const { people, own } = props
  const light = useId()
  const { places, card } = placesOf(people, own !== undefined)
  const order = fillOrder(places.length, own !== undefined).slice(0, people)
  const half = BOX.height / 2
  return (
    <div
      className={cn(styles.small, props.dimmed && styles.dimmed, props.className)}
      data-people={people}
    >
      <svg viewBox={`0 0 ${BOX.width} ${BOX.height}`} className={styles.drawing} aria-hidden="true">
        <defs>
          <radialGradient id={light}>
            <stop offset="0" className={styles.lit} />
            <stop offset="0.5" className={styles.half} />
            <stop offset="1" className={styles.unlit} />
          </radialGradient>
        </defs>
        <rect className={styles.rail} width={BOX.width} height={BOX.height} rx={half} />
        <rect
          className={styles.felt}
          x={RAIL}
          y={RAIL}
          width={BOX.width - 2 * RAIL}
          height={BOX.height - 2 * RAIL}
          rx={half - RAIL}
        />
        <ellipse
          className={styles.light}
          cx={BOX.width / 2}
          cy={half}
          rx={BOX.width / 2 - RAIL}
          ry={half - RAIL}
          fill={`url(#${light})`}
        />
        {places.map((place, index) => (
          <rect
            key={`${place.x} ${place.y}`}
            className={cn(styles.place, own !== undefined && index === 0 && styles.ownPlace)}
            x={place.x - card.width / 2}
            y={place.y - card.height / 2}
            width={card.width}
            height={card.height}
            rx={card.width * 0.14}
          />
        ))}
        {order.map((index, nth) => (
          <Card
            key={index}
            at={places[index]!}
            width={card.width}
            height={card.height}
            order={nth}
          />
        ))}
        {own?.seated === true ? (
          <Card at={places[0]!} width={card.width} height={card.height} order={0} own />
        ) : null}
      </svg>
      {own === undefined ? null : (
        <span aria-hidden="true" className={styles.plate}>
          <span className={styles.name}>{own.plate}</span>
        </span>
      )}
      {props.children === undefined ? null : <div className={styles.middle}>{props.children}</div>}
    </div>
  )
}
