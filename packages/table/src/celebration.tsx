/**
 * The one burst of a consensus: canvas-confetti on a canvas of its own over the table, which takes no pointer. The
 * library is loaded when the first celebration asks for it. Mounting fires once; unmounting stops it. Its colours are
 * the table's tokens, read off the page.
 */
import { useEffect, useRef } from 'react'
import { CELEBRATE_AT } from './motion.ts'
import styles from './table.module.css'

/** The seam a test replaces: where the library comes from. */
export const confettiSource = { load: () => import('canvas-confetti') }

const TOKENS = [
  '--fpp-card-face',
  '--fpp-glow',
  '--basalt-brand-fill',
  '--basalt-good',
  '--basalt-warn',
]

/** The tokens as the hex strings the library takes; empty where nothing can paint (a test's DOM). */
function paletteOf(canvas: HTMLCanvasElement): string[] {
  const brush = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!brush) return []
  const probe = document.createElement('span')
  canvas.after(probe)
  const colours = TOKENS.map((token) => {
    probe.style.color = `var(${token})`
    brush.fillStyle = getComputedStyle(probe).color
    brush.fillRect(0, 0, 1, 1)
    const [red = 0, green = 0, blue = 0] = brush.getImageData(0, 0, 1, 1).data
    return '#' + [red, green, blue].map((part) => part.toString(16).padStart(2, '0')).join('')
  })
  probe.remove()
  return colours
}

/** Where the burst starts, as parts of the canvas: the stack in the middle of the felt. */
export function Celebration({ x, y }: { readonly x: number; readonly y: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  // The place of the first render: a table that changes size while the pieces fly does not fire again.
  const origin = useRef({ x, y })

  useEffect(() => {
    let over = false
    let stop = () => {}
    // Caught at once: the chunk can fail before the timer asks for it.
    const library = confettiSource.load().catch(() => null)
    const timer = setTimeout(() => {
      library
        .then((module) => {
          const canvas = ref.current
          if (over || module === null || canvas === null) return false
          const { default: confetti } = module
          // The library draws in canvas pixels, so every length is scaled to the screen's density.
          const density = window.devicePixelRatio || 1
          canvas.width = canvas.clientWidth * density
          canvas.height = canvas.clientHeight * density
          const fire = confetti.create(canvas, { resize: false })
          stop = () => fire.reset()
          const colors = paletteOf(canvas)
          void fire({
            particleCount: 90,
            spread: 360,
            startVelocity: 24 * density,
            gravity: 0.9 * density,
            decay: 0.9,
            // About 0.7 s at 60 Hz, so nothing moves 1.6 s after the reveal.
            ticks: 42,
            scalar: 0.8 * density,
            origin: origin.current,
            disableForReducedMotion: true,
            ...(colors.length === 0 ? {} : { colors }),
          })
          return true
        })
        // No confetti is no failure of the round.
        .catch(() => undefined)
    }, CELEBRATE_AT)
    return () => {
      over = true
      clearTimeout(timer)
      stop()
    }
  }, [])

  return <canvas ref={ref} className={styles.confetti} data-confetti="" aria-hidden="true" />
}
