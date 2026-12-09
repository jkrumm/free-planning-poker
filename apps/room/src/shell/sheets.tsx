import { currentRound } from '@fpp/room-core/view'
import type { MessageDescriptor } from '@lingui/core'
import { useLingui } from '@lingui/react/macro'
import { Button } from 'basalt-ui/ui/button'
import { Card, CardBand } from 'basalt-ui/ui/card'
import { ScrollArea } from 'basalt-ui/ui/scroll-area'
import { Sheet, SheetClose, SheetContent, type SheetSnap } from 'basalt-ui/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'basalt-ui/ui/tabs'
import { Settings } from 'lucide-react'
import {
  type ComponentType,
  type ReactNode,
  Suspense,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { useAppEnv } from '../app-env.tsx'
import { Table } from '../table-entry.ts'
import { useBoxSize } from './layout.ts'
import { RAIL_ICON_IDS } from './panel-rail/rail-icons.ts'
import { PeopleList } from './people-rail.tsx'
import { contributions, phoneDocks, useFeatures } from './registry.ts'
import { type RoomLayout, useRoomContext } from './room-context.tsx'
import { useTable } from './table-stage.tsx'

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
 * Where the Room sheet rests, by what opened it, held until it closes: the strip's outcome shows the result from a third
 * of the screen, the people from half, a link or a key at full. basalt-ui's Sheet opens at its first point and cannot be
 * told or asked where it rests, and has no point under a third (upstream:6027): once it can, one list does for all.
 * A phone on its side is too low for any rest but the full one.
 */
const restsOf = (entry: string, side: boolean): readonly SheetSnap[] =>
  side || (entry !== 'result' && entry !== 'people')
    ? ['full']
    : entry === 'result'
      ? ['third', 'half', 'full']
      : ['half', 'full']

/** The Room sheet's segments: the people, the result, then the rail's other panels; the rail's Settings is its gear. */
export function useSegments() {
  const { t, i18n } = useLingui()
  const features = useFeatures()
  const result = phoneDocks(features).map((dock) => dock.result)[0]
  const panels = RAIL_ICON_IDS.flatMap((id) => {
    const panel = features.find((feature) => feature.id === id)?.panel
    return panel === undefined ? [] : [{ id: id as string, title: i18n._(panel.title) }]
  })
  return [
    { id: 'people', title: t`People` },
    ...(result === undefined ? [] : [{ id: 'result', title: i18n._(result.title) }]),
    ...panels,
  ]
}

/** What was opened and what is shown now; kept while the sheet leaves, so nothing in it changes on the way out. */
type Held = { readonly entry: string; readonly segment: string; readonly open: boolean }

const holding = (held: Held | null, panel: string | null): Held | null => {
  if (panel === null) return held?.open === true ? { ...held, open: false } : held
  if (held?.open !== true) return { entry: panel, segment: panel, open: true }
  return held.segment === panel ? held : { ...held, segment: panel }
}

/**
 * What a person opened below 700 px of room width: the Room sheet with its segments, or another panel (the feedback
 * form) in a sheet of its own.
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
  const segments = useSegments()
  const [held, setHeld] = useState<Held | null>(null)
  const now = holding(held, props.feature)
  if (now !== held) setHeld(now)
  const segmented = now !== null && segments.some((segment) => segment.id === now.segment)
  const other = features.find((feature) => feature.id === now?.segment)?.panel
  return (
    <>
      <SegmentedSheet
        held={segmented ? now : null}
        segments={segments}
        onClose={props.onClose}
        room={props.room}
      />
      <RoomSheet
        open={!segmented && now?.open === true && other !== undefined}
        onClose={props.onClose}
        layout={props.layout}
        title={segmented || other === undefined ? '' : i18n._(other.title)}
        kind="panel"
      >
        {segmented || other === undefined ? null : <other.Panel />}
      </RoomSheet>
    </>
  )
}

/**
 * The room in one sheet over a page that stays live: the segments, the settings' gear and, because the sheet covers the
 * dock, the dock's next step again.
 */
function SegmentedSheet(props: {
  readonly held: Held | null
  readonly segments: readonly { readonly id: string; readonly title: string }[]
  readonly onClose: () => void
  readonly room: string
}) {
  const { t } = useLingui()
  const features = useFeatures()
  const env = useAppEnv()
  const side = useSyncExternalStore(env.watchSystem, env.shortLandscape)
  const { openPanel, openSettings } = useRoomContext()
  const { held } = props
  const name = useId()
  const rests = restsOf(held?.entry ?? '', side)
  return (
    <Sheet
      open={held?.open === true}
      onOpenChange={(next) => {
        if (!next) props.onClose()
      }}
      present="bottom"
      snapPoints={rests}
      modeless
    >
      {/* Plain: basalt's header and body padding leave nothing of a third of a small phone for the segment itself. */}
      <SheetContent
        plain
        title={t`Room`}
        aria-labelledby={name}
        data-testid="panel-sheet"
        data-rests={rests.join(' ')}
      >
        {/* As high as a sheet goes whatever the segment holds, so the rests apply and a switch of segment moves nothing. */}
        <div className="grid h-dvh min-h-0 grid-cols-1 grid-rows-1">
          <Tabs
            variant="segment"
            value={held?.segment ?? null}
            onValueChange={(next) => openPanel(String(next))}
          >
            {/* One child of the tabs, so their gap does not take a result row from the lowest rest. */}
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex flex-col gap-1 px-4">
                <div className="flex items-center gap-2">
                  <p id={name} className="min-w-0 flex-1 text-base font-medium break-words">
                    {props.room}
                  </p>
                  <Button
                    shape="icon"
                    size="sm"
                    variant="ghost"
                    aria-label={t`Settings`}
                    data-testid="open-settings"
                    onClick={() => {
                      props.onClose()
                      openSettings()
                    }}
                  >
                    <Settings aria-hidden />
                  </Button>
                  <SheetClose />
                </div>
                {/* The segments wrap where a language's words do not fit in a row: nothing here scrolls sideways. */}
                <TabsList aria-label={props.room} className="flex-wrap">
                  {props.segments.map((segment) => (
                    <TabsTrigger
                      key={segment.id}
                      value={segment.id}
                      data-testid="sheet-segment"
                      data-segment={segment.id}
                      className="flex-auto"
                    >
                      {segment.title}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>
              {/* Less room at the end: the scroll area keeps its bar's width there. */}
              <div className="min-h-0 flex-1 ps-4 pe-1.5 pt-2">
                <ScrollArea className="max-h-full">
                  {held === null ? null : (
                    <TabsContent value={held.segment}>
                      <div className="flex flex-col gap-4">
                        <Segment id={held.segment} />
                      </div>
                    </TabsContent>
                  )}
                </ScrollArea>
              </div>
              {/* The dock's own button size: it is the same step under the same thumb. */}
              <div
                data-testid="sheet-primary"
                data-density="comfortable"
                className="flex border-t border-border px-3 py-2"
              >
                {phoneDocks(features).map(({ feature, Primary }) => (
                  <Primary key={feature} sheet />
                ))}
              </div>
            </div>
          </Tabs>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function Segment(props: { readonly id: string }) {
  const features = useFeatures()
  if (props.id === 'people') return <People />
  if (props.id === 'result') return <Result />
  const panel = features.find((feature) => feature.id === props.id)?.panel
  return panel === undefined ? null : <panel.Panel />
}

/** The suite's id of the revealed votes. */
const SHOWN = { 'data-testid': 'result' }

/** The picked table's result card for the round, and under it what a dock adds (the final value). */
function Result() {
  const features = useFeatures()
  const table = useTable()
  const box = useRef<HTMLDivElement>(null)
  const size = useBoxSize(box)
  const { view } = useRoomContext()
  const revealed = view !== null && currentRound(view).state === 'revealed'
  return (
    <div ref={box}>
      {/* One boundary: the card and what stands under it arrive together, so nothing jumps. */}
      <Suspense fallback={null}>
        <div className="flex flex-col gap-4" {...(revealed ? SHOWN : {})}>
          {table === null ? null : <Table {...table} part="result" size={size} />}
          {phoneDocks(features).map((dock) => (
            <dock.result.Result key={dock.feature} />
          ))}
        </div>
      </Suspense>
    </div>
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
