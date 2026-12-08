import type { MessageDescriptor } from '@lingui/core'
import { useLingui } from '@lingui/react/macro'
import { Card, CardBand } from 'basalt-ui/ui/card'
import { Sheet, SheetContent } from 'basalt-ui/ui/sheet'
import type { ComponentType, ReactNode } from 'react'
import { PeopleList } from './people-rail.tsx'
import { contributions, phoneDocks, useFeatures } from './registry.ts'
import type { RoomLayout } from './room-context.tsx'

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

/**
 * The panel a person opened from the dock, below 700 px of room width: a feature's, the people under the room's whole
 * name with what a dock says of them above, or a dock's result.
 */
export function PanelSheet(props: {
  readonly feature: string | null
  readonly onClose: () => void
  readonly layout: RoomLayout
  /** The room's name, which the phone's bar may cut. */
  readonly room: string
}) {
  const { i18n } = useLingui()
  const features = useFeatures()
  const people = props.feature === 'people'
  const result =
    props.feature === 'result' ? phoneDocks(features).map((dock) => dock.result)[0] : undefined
  const found = features.find((feature) => feature.id === props.feature)?.panel
  const shown = result ?? found
  return (
    <RoomSheet
      open={people || shown !== undefined}
      onClose={props.onClose}
      layout={props.layout}
      title={people ? props.room : shown === undefined ? '' : i18n._(shown.title)}
      kind="panel"
    >
      {people ? (
        <People />
      ) : result !== undefined ? (
        <result.Result />
      ) : found === undefined ? null : (
        <found.Panel />
      )}
    </RoomSheet>
  )
}

function People() {
  const features = useFeatures()
  return (
    <>
      {phoneDocks(features).map(({ feature, People }) => (
        <People key={feature} />
      ))}
      <Card>
        <div className="px-2 py-3">
          <PeopleList facts />
        </div>
      </Card>
    </>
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

/** Every registered settings section, in order: the sheet's body below 700 px and the rail's Settings panel from there. */
export function SettingsSections() {
  const features = useFeatures()
  return contributions(features, (feature) => feature.settings).map((section) => (
    <Section
      key={section.feature}
      title={section.title}
      Section={section.Section}
      feature={section.feature}
    />
  ))
}

/** The settings sheet below 700 px of room width (docs/v9/UX.md, The frame and its look): every section, over the table. */
export function SettingsSheet(props: {
  readonly open: boolean
  readonly onClose: () => void
  readonly layout: RoomLayout
}) {
  const { t } = useLingui()
  return (
    <RoomSheet
      open={props.open}
      onClose={props.onClose}
      layout={props.layout}
      title={t`Settings`}
      kind="settings"
    >
      <SettingsSections />
    </RoomSheet>
  )
}
