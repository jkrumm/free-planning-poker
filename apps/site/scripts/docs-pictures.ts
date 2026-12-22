/**
 * Writes the pictures of the documentation from `make ui-shots` output: `bun apps/site/scripts/docs-pictures.ts`
 * (docs/site-content.md, Documentation). Every picture gets a light and a dark file; one with a `phone` case gets the
 * phone's own screen in both schemes too, because the labels of a wide screen cannot be read on a narrow one.
 */
import { join } from 'node:path'

/** `x y width height` of the screenshot; with none, the whole of it. */
type Crop = readonly [number, number, number, number]
type Picture = { case: string; crop?: Crop; phone?: string }

const table: Crop = [80, 48, 1125, 752]

export const docsPictures: Record<string, Picture> = {
  feedback: { case: 'room--feedback-filled--1280', crop: [0, 0, 400, 340] },
  insights: { case: 'insights--seeded--1280' },
  'invite-locked': {
    case: 'access--invite-panel-locked--1280',
    phone: 'access--invite-panel-locked--360',
  },
  'invite-your-team': {
    case: 'access--empty-table--1280',
    crop: [95, 80, 660, 720],
    phone: 'access--empty-table--360',
  },
  join: { case: 'lobby--open--360', crop: [0, 0, 360, 500] },
  'lock-settings': { case: 'access--lock-section--1280', phone: 'access--lock-section--360' },
  'new-room': { case: 'home--empty--1280', phone: 'home--empty--360' },
  reconnecting: {
    case: 'room--status-reconnecting--1280',
    crop: [0, 0, 1280, 660],
    phone: 'room--status-reconnecting--360',
  },
  'room-address': { case: 'address--booked--1280', phone: 'address--booked--360' },
  'round-countdown': {
    case: 'round--auto-reveal--1280',
    crop: table,
    phone: 'round--auto-reveal--360',
  },
  'round-voting': { case: 'round--voting-9--1280', crop: table, phone: 'round--voting-9--360' },
  'settings-device': {
    case: 'settings--appearance--1280',
    phone: 'settings--appearance--360',
  },
  settings: { case: 'rail--settings--1280', phone: 'settings--room--360' },
  summary: { case: 'summary--decided--1280', crop: [8, 408, 384, 347] },
  'table-split': {
    case: 'round--revealed--1280',
    crop: [80, 48, 1125, 720],
    phone: 'round--revealed--360',
  },
  topics: { case: 'topics--five--1280', crop: [8, 222, 384, 342] },
  'your-rooms': { case: 'home--list--1280', phone: 'home--list--360' },
}

type Size = { width: number; height: number }

const root = join(import.meta.dir, '../../..')
const shots = join(root, 'apps/room/ui-shots')
const out = join(root, 'apps/site/public/docs/img')

/** The size a PNG's header states. */
const pngSize = async (path: string): Promise<Size> => {
  const view = new DataView(await Bun.file(path).slice(16, 24).arrayBuffer())
  return { width: view.getUint32(0), height: view.getUint32(4) }
}

/** Both schemes of one case as `<name>.webp` and `<name>-dark.webp`; their common size. */
async function write(name: string, shot: string, crop?: Crop): Promise<Size> {
  const sizes: Size[] = []
  for (const [scheme, suffix] of [
    ['light', ''],
    ['dark', '-dark'],
  ] as const) {
    const from = join(shots, `${shot}--${scheme}.png`)
    const size = crop ? { width: crop[2], height: crop[3] } : await pngSize(from)
    const cut = crop ? ['-crop', ...crop.map(String)] : []
    const done = Bun.spawnSync(
      ['cwebp', '-quiet', '-q', '82', ...cut, from, '-o', join(out, `${name}${suffix}.webp`)],
      { stderr: 'inherit' },
    )
    if (done.exitCode !== 0) throw new Error(`cwebp failed on ${from}`)
    sizes.push(size)
  }
  const [light, dark] = sizes
  if (light!.width !== dark!.width || light!.height !== dark!.height)
    throw new Error(`${shot}: the two schemes differ in size`)
  return light!
}

if (import.meta.main) {
  const manifest: Record<string, Size & { phone?: Size }> = {}
  for (const [name, picture] of Object.entries(docsPictures)) {
    const size = await write(name, picture.case, picture.crop)
    manifest[name] = picture.phone
      ? { ...size, phone: await write(`${name}-phone`, picture.phone) }
      : size
  }
  await Bun.write(
    join(root, 'apps/site/src/data/docs-pictures.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
  )
}
