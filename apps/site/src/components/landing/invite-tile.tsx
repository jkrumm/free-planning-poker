/**
 * The invite tile: one person alone at a locked room's table, and at its centre the invitation the room shows then
 * (docs/v9/UX.md, Flows: inviting): the link with the password in its fragment, and the password to read aloud.
 */
import type { ScriptFrame } from '@fpp/room-core/sim'
import type { LandingMessages } from './catalogue.ts'
import { Stage } from './stage.tsx'
import { tableMessages } from './table-messages.ts'

export type InviteTileProps = {
  /** The frame the room's reducer played at build time (frames.ts). */
  readonly frame: ScriptFrame
  readonly words: LandingMessages['app']
  readonly invite: LandingMessages['access']
  readonly locale: string
  /** The link as the room writes it, `<origin>/room/<slug>#<password>`, and the password. */
  readonly link: string
  readonly password: string
}

export function InviteTile({ frame, words, invite, locale, link, password }: InviteTileProps) {
  const center = (
    <div className="flex max-w-56 flex-col items-center gap-1 text-center text-sm">
      <strong>{invite.inviteLocked}</strong>
      <span>{invite.inviteSeat}</span>
      <span className="text-xs">{invite.inviteLink}</span>
      <code className="font-mono text-xs break-all">{link}</code>
      <span className="text-xs">{invite.invitePassword}</span>
      <code className="font-mono">{password}</code>
    </div>
  )
  return (
    <Stage frame={frame} size="tile" messages={tableMessages(words, locale)} center={center} crop />
  )
}
