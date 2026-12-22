import { useLingui } from '@lingui/react/macro'
import { Link } from '@tanstack/react-router'
import { Button } from 'basalt-ui/ui/button'
import { MapPinned } from 'lucide-react'
import { useEffect } from 'react'
import { StatusCard } from '../../shell/status-screens.tsx'

/** What an address the app has no page for shows, in the frame of every screen without a table. */
export function NotFound() {
  const { t } = useLingui()
  const title = t`This page does not exist`
  useEffect(() => {
    document.title = title
  }, [title])
  return (
    <main
      data-density="comfortable"
      className="flex flex-1 flex-col items-center px-4 pt-10 pb-16 @regular:pt-24"
    >
      <StatusCard
        icon={MapPinned}
        title={title}
        level={1}
        action={
          <Button
            variant="primary"
            nativeButton={false}
            render={<Link to="/room" data-testid="back-to-rooms" />}
          >
            {t`Go to your rooms`}
          </Button>
        }
      >
        {t`Check the address, or open a room from your list.`}
      </StatusCard>
    </main>
  )
}
