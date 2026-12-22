import { useLingui } from '@lingui/react/macro'
import { QUIET, qrOf, qrPath } from './qr.ts'
import styles from './invite-qr.module.css'

/**
 * The invite link for a camera: a phone in the meeting room takes its seat from somebody's laptop. The link never leaves
 * the page for it, so a locked room's password in it stays as private as the link itself.
 */
export function InviteQr(props: { readonly link: string }) {
  const { t } = useLingui()
  const { size, dark } = qrOf(props.link)
  const side = size + 2 * QUIET
  return (
    <figure className="flex flex-col items-center gap-2">
      <svg
        aria-hidden="true"
        data-testid="invite-qr"
        viewBox={`${-QUIET} ${-QUIET} ${side} ${side}`}
        shapeRendering="crispEdges"
        className={styles.code}
      >
        <path d={qrPath(dark)} />
      </svg>
      <figcaption className="text-sm text-muted-foreground">
        {t`Others can scan it to join`}
      </figcaption>
    </figure>
  )
}
