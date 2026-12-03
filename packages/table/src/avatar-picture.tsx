import { avatarOf, type Avatar } from './avatar.ts'

// No coordinate here is a card of the default deck (8, 13, 21) as a token of its own: the suite searches the page.
const SHAPE: Readonly<Record<Avatar['shape'], string>> = {
  circle: 'M20 7a15 15 0 1 1 0 30 15 15 0 1 1 0-30Z',
  square: 'M7 9h26v26H7Z',
  triangle: 'M20 6 35 33H5Z',
  diamond: 'M20 4 36 20 20 36 4 20Z',
  hexagon: 'M12 6h16l9 14-9 14H12L3 20Z',
  ring: 'M20 4a16 16 0 1 1 0 32 16 16 0 1 1 0-32Zm0 9a7 7 0 1 0 0 14 7 7 0 1 0 0-14Z',
}
const MARK_AT = [
  [15, 17],
  [25, 17],
  [20, 25],
  [20, 15],
] as const

/**
 * The picture of an avatar seed (docs/v9/UX.md, The room: generated, no uploads), on the basalt tokens of its host. The
 * host sizes it with `className`. Without a `label` it is decoration: the seat's name beside it says who it is.
 */
export function AvatarPicture(props: {
  readonly seed: string
  readonly className: string
  readonly label?: string
  readonly 'data-testid'?: string
}) {
  const { shape, tone, mark } = avatarOf(props.seed)
  const [x, y] = MARK_AT[mark]!
  return (
    <svg
      viewBox="0 0 40 40"
      {...(props.label === undefined
        ? { 'aria-hidden': true }
        : { role: 'img', 'aria-label': props.label })}
      data-testid={props['data-testid']}
      data-shape={shape}
      className={props.className}
    >
      {/* The chart colours: five token hues that stay apart in light and dark. */}
      <path d={SHAPE[shape]} fillRule="evenodd" fill={`var(--basalt-chart-${tone + 1})`} />
      <circle cx={x} cy={y} r="4" fill="var(--basalt-card)" />
    </svg>
  )
}
