/**
 * A still table: the picked table (`@fpp/table`) on one frame the room's reducer played, at a fixed design size. It is
 * a picture of a room: inert, labelled by the step or the block it illustrates. `ScrollTable` (scroll-island.tsx)
 * mounts it and moves it from one frame to the next.
 */
import type { ScriptFrame } from '@fpp/room-core/sim'
import { Table } from '@fpp/table'
import type { TableMessages } from '@fpp/table/contract'
import styles from './still.module.css'

/** The design size of every still table: the tall felt. The bar with the topic is the hero's; a still table leaves it out. */
export const STILL_SIZE = { width: 400, height: 480 } as const

const ignore = () => {}

/** The invitation the room puts at the centre of the table while a person sits alone, in the room's words. */
export type Invitation = {
  readonly title: string
  readonly seat: string
  readonly link: string
}

export type StillTableProps = {
  readonly frame: ScriptFrame
  readonly messages: TableMessages
  readonly invitation?: Invitation
  /** The table's motion is on for the change to this frame; off, every change shows its end state at once. */
  readonly moving?: boolean
}

/** The link breaks after its host, so it reads as two whole parts on the felt. */
function Center({ title, seat, link }: Invitation) {
  const path = link.indexOf('/')
  return (
    <div className={styles.invite}>
      <strong className={styles.inviteTitle}>{title}</strong>
      <span>{seat}</span>
      <code className={styles.link}>
        {link.slice(0, path)}
        <wbr />
        {link.slice(path)}
      </code>
    </div>
  )
}

export function StillTable({ frame, messages, invitation, moving = false }: StillTableProps) {
  const center = invitation === undefined ? undefined : <Center {...invitation} />
  return (
    <div className={styles.fit}>
      <div className={styles.still} data-frame={frame.index} inert>
        <Table
          view={frame.view}
          now={frame.now}
          size={STILL_SIZE}
          preferences={{ calm: true, reducedMotion: !moving, sound: false, theme: 'light' }}
          messages={messages}
          onIntent={ignore}
          effects={[]}
          center={center}
          part="felt"
          docked
        />
      </div>
    </div>
  )
}
