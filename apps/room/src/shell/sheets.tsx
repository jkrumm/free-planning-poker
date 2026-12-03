import type { MessageDescriptor } from '@lingui/core'
import { useLingui } from '@lingui/react/macro'
import { Card, CardBand } from 'basalt-ui/ui/card'
import { Sheet, SheetContent } from 'basalt-ui/ui/sheet'
import type { ComponentType, ReactNode } from 'react'
import { contributions, useFeatures } from './registry.ts'
import type { RoomLayout } from './room-context.tsx'

/** A panel beside the table: a card titled by the feature. */
export function PanelCard(props: {
  readonly title: string
  readonly feature: string
  readonly children: ReactNode
}) {
  return (
    <Card data-testid="panel" data-panel={props.feature}>
      <CardBand title={props.title} />
      <div className="flex flex-col gap-3 px-4 pb-4">{props.children}</div>
    </Card>
  )
}

/** Under 700 px of room width a sheet takes the whole screen; from there it opens at the side. */
const presentOf = (layout: RoomLayout) => (layout === 'narrow' ? 'bottom' : 'right')

/** One sheet over the table, open while `open`. */
function RoomSheet(props: {
  readonly open: boolean
  readonly onClose: () => void
  readonly layout: RoomLayout
  readonly title: string
  readonly kind: 'settings' | 'panel'
  readonly children: ReactNode
}) {
  const narrow = props.layout === 'narrow'
  const body = <div className="flex flex-col gap-4">{props.children}</div>
  return (
    <Sheet
      open={props.open}
      onOpenChange={(next) => {
        if (!next) props.onClose()
      }}
      present={presentOf(props.layout)}
      {...(narrow ? { snapPoints: ['full'] as const } : {})}
    >
      {props.kind === 'settings' ? (
        <SheetContent title={props.title} data-testid="settings-sheet">
          {body}
        </SheetContent>
      ) : (
        <SheetContent title={props.title} data-testid="panel-sheet">
          {body}
        </SheetContent>
      )}
    </Sheet>
  )
}

/** The panel a person opened from the menu, below 1100 px of room width. */
export function PanelSheet(props: {
  readonly feature: string | null
  readonly onClose: () => void
  readonly layout: RoomLayout
}) {
  const { i18n } = useLingui()
  const features = useFeatures()
  const found = features.find((feature) => feature.id === props.feature)?.panel
  return (
    <RoomSheet
      open={found !== undefined}
      onClose={props.onClose}
      layout={props.layout}
      title={found === undefined ? '' : i18n._(found.title)}
      kind="panel"
    >
      {found === undefined ? null : <found.Panel />}
    </RoomSheet>
  )
}

function Section(props: {
  readonly title: MessageDescriptor
  readonly Section: ComponentType
  readonly feature: string
}) {
  const { i18n } = useLingui()
  return (
    <Card data-testid="settings-section" data-section={props.feature}>
      <CardBand title={i18n._(props.title)} />
      <div className="flex flex-col gap-3 px-4 pb-4">
        <props.Section />
      </div>
    </Card>
  )
}

/** The one settings sheet (docs/v9/UX.md, The frame and its look): every registered section, over the table. */
export function SettingsSheet(props: {
  readonly open: boolean
  readonly onClose: () => void
  readonly layout: RoomLayout
}) {
  const { t } = useLingui()
  const features = useFeatures()
  const sections = contributions(features, (feature) => feature.settings)
  return (
    <RoomSheet
      open={props.open}
      onClose={props.onClose}
      layout={props.layout}
      title={t`Settings`}
      kind="settings"
    >
      {sections.map((section) => (
        <Section
          key={section.feature}
          title={section.title}
          Section={section.Section}
          feature={section.feature}
        />
      ))}
    </RoomSheet>
  )
}
