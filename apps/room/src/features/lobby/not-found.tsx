import { useLingui } from '@lingui/react/macro'
import { Link } from '@tanstack/react-router'
import { useEffect } from 'react'

/** What an address the app has no page for shows. */
export function NotFound() {
  const { t } = useLingui()
  const title = t`This page does not exist`
  useEffect(() => {
    document.title = title
  }, [title])
  return (
    <main>
      {/* oxlint-disable-next-line basalt/primitive-bypass -- plain room until v9-room-shell replaces this screen; no basalt-ui gap */}
      <h1>{title}</h1>
      <p>
        <Link to="/room" data-testid="back-to-rooms">
          {t`Back to your rooms`}
        </Link>
      </p>
    </main>
  )
}
