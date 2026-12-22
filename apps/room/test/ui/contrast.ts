/** Runs in the page: the lowest contrast of the ink against any pixel of the screenshot of the words' box. */
export async function lowestContrast(input: { readonly ink: string; readonly png: string }) {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
  const image = new Image()
  await new Promise((done) => {
    image.addEventListener('load', done)
    image.src = `data:image/png;base64,${input.png}`
  })
  const { width, height } = image
  const canvas = context.canvas
  canvas.width = width
  canvas.height = height
  context.drawImage(image, 0, 0)
  const rgba = (css: string) => {
    const probe = document.createElement('canvas').getContext('2d')!
    probe.fillStyle = css
    probe.fillRect(0, 0, 1, 1)
    return Array.from(probe.getImageData(0, 0, 1, 1).data)
  }
  const luminance = ([r, g, b]: readonly number[]) => {
    const linear = (channel: number) => {
      const value = channel / 255
      return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
    }
    return 0.2126 * linear(r!) + 0.7152 * linear(g!) + 0.0722 * linear(b!)
  }
  const inkLight = luminance(rgba(input.ink))
  const pixels = context.getImageData(0, 0, width, height).data
  let lowest = Infinity
  for (let offset = 0; offset < pixels.length; offset += 4) {
    const ground = luminance([pixels[offset]!, pixels[offset + 1]!, pixels[offset + 2]!])
    const ratio = (Math.max(inkLight, ground) + 0.05) / (Math.min(inkLight, ground) + 0.05)
    lowest = Math.min(lowest, ratio)
  }
  return lowest
}
