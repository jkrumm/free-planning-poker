import type { TableSize } from '@fpp/table/contract'

/** Equal distances along the ellipse, rather than equal angles that crowd its ends. */
function ringPoints({ rx, ry, count }: { rx: number; ry: number; count: number }) {
  const samples = Array.from({ length: 721 }, (_, i) => {
    const angle = (i / 720) * Math.PI * 2
    return { x: -Math.sin(angle) * rx, y: Math.cos(angle) * ry, angle }
  })
  const distances = [0]
  for (let i = 1; i < samples.length; i++) {
    const previous = samples[i - 1]!
    const current = samples[i]!
    distances.push(distances[i - 1]! + Math.hypot(current.x - previous.x, current.y - previous.y))
  }
  const length = distances.at(-1)!
  return Array.from({ length: count }, (_, i) => {
    const target = (i / count) * length
    const at = distances.findIndex((distance) => distance >= target)
    return samples[Math.max(0, at)]!
  })
}

export function tableLayout({
  size,
  count,
  revealed,
}: {
  size: TableSize
  count: number
  revealed: boolean
}) {
  const phone = size.width < 600
  const dense = count > 16
  const compact = count > 9
  const side = phone || !revealed ? 0 : Math.min(390, size.width * 0.29)
  const width = phone ? size.width - 24 : size.width - 64 - side - (side ? 24 : 0)
  const height = phone ? (revealed ? 322 : 350) : size.height - (revealed ? 192 : 260)
  const tableWidth = phone ? width - (dense ? 116 : 108) : width - 72
  const tableHeight = phone
    ? height - 50
    : Math.min(height - 68, tableWidth * (compact ? 0.68 : 0.58))
  const wallScale = size.width > 1600 ? 1.25 : 1
  const avatar = phone
    ? dense
      ? 18
      : compact
        ? 23
        : 31
    : (dense ? 28 : compact ? 34 : 42) * wallScale
  const cardWidth = phone
    ? dense
      ? 16
      : compact
        ? 26
        : 33
    : (dense ? 30 : compact ? 42 : 54) * wallScale
  const cardHeight = Math.round((cardWidth * 1.44) / 2) * 2
  const rx = tableWidth / 2 - (phone ? 7 : 12)
  const ry = tableHeight / 2 - (phone ? 7 : 12)
  const inset = phone ? (compact ? 30 : 46) : compact ? 58 : 80
  const inner = ringPoints({ rx: rx - inset, ry: ry - inset, count })
  const points = ringPoints({ rx, ry, count }).map((point, index) => {
    const card = inner[index]!
    const cardX = phone && dense ? card.x : -Math.sin(point.angle) * (rx - inset)
    const cardY = phone && dense ? card.y : Math.cos(point.angle) * (ry - inset)
    const angle =
      phone && dense
        ? (Math.atan2(Math.sin(card.angle) / (rx - inset), Math.cos(card.angle) / (ry - inset)) *
            180) /
          Math.PI
        : 0
    return { x: point.x, y: point.y, cardX, cardY, angle }
  })
  return {
    phone,
    dense,
    compact,
    width,
    height,
    tableWidth,
    tableHeight,
    avatar,
    cardWidth,
    cardHeight,
    side,
    points,
  }
}
