/**
 * The overflow check of every case: no element's text is clipped, ellipsised or wider than its box, and the document
 * does not scroll sideways. A finding names the element's test id (the nearest one around it) and the locale. It needs
 * layout, so it runs in the browser. A box that scrolls on purpose (`overflow: auto` or `scroll`) and text hidden for
 * the eye alone (a box of one pixel) are not findings, nor is an icon button's invisible 44 px hit area: it holds no
 * text. Neither is a name the table's plate cuts with an ellipsis where the whole name is the seat's accessible name and
 * stands whole in the people list, or where the room's rail or the phone's People button is drawn, whose list holds it
 * one key or tap away: a plate keeps its size while cards land and turn, so it cannot wrap. Nor are the phone frame's
 * one-line room name and topic, which stand whole over the people in their sheet and in the Topics panel
 * (apps/room/AGENTS.md, Proving a screen). Nor is the part of a bottom sheet below the screen while it rests under its
 * full height: the sheet pads its content by that much, so everything in it is on the screen or scrolls there.
 */
import type { Page } from '@playwright/test'

/* oxlint-disable unicorn/consistent-function-scoping -- the function runs in the page: all it uses lives inside it */
export function overflowFindings(
  page: Page,
  options: { readonly cutPlates?: 'allowed' | 'findings' } = {},
): Promise<readonly string[]> {
  return page.evaluate((cutPlates) => {
    const SLACK = 1
    const findings = new Set<string>()
    const canvas = document.createElement('canvas').getContext('2d')!

    const nameOf = (element: Element): string => {
      const own = element.closest('[data-testid]')
      const tag = element.tagName.toLowerCase()
      if (own === null) return `${tag} (no test id) "${element.textContent?.trim().slice(0, 40)}"`
      const id = own.getAttribute('data-testid')!
      return own === element ? id : `${id} > ${tag}`
    }
    const scrolls = (value: string) => value === 'auto' || value === 'scroll'
    const clips = (value: string) => value === 'hidden' || value === 'clip'
    const widthOf = (text: string, style: CSSStyleDeclaration) => {
      canvas.font = style.font
      return canvas.measureText(text).width
    }

    const forTheReader = (element: Element): boolean => {
      for (let holder = element.parentElement; holder !== null; holder = holder.parentElement)
        if (
          holder.clientWidth <= 1 &&
          holder.clientHeight <= 1 &&
          clips(getComputedStyle(holder).overflowX)
        )
          return true
      return false
    }

    // A cut name that is said and shown whole elsewhere: hidden from a reader, inside the accessible name of what
    // holds it, and a name of the people list, which from 700 px is the rail's People panel.
    const railNames = new Set(
      [...document.querySelectorAll('[data-testid=seats] [data-testid=seat-name]')].map((name) =>
        name.textContent!.trim(),
      ),
    )
    const railed =
      document.querySelector('[data-slot=panel-rail-strip], [data-testid=phone-people]') !== null
    // The phone's bar and strip hold one line each: the name stands whole in the people's sheet, the topic in Topics.
    const oneLine = (element: HTMLElement, style: CSSStyleDeclaration) =>
      style.textOverflow === 'ellipsis' &&
      element.matches('[data-testid=phone-bar] h1, [data-testid=round] [data-cut]') &&
      document.querySelector('[data-testid=phone-people]') !== null
    const standsWhole = (element: HTMLElement, style: CSSStyleDeclaration) => {
      const name = element.textContent!.trim()
      const label = element.parentElement?.closest('[aria-label]')?.getAttribute('aria-label') ?? ''
      return (
        style.textOverflow === 'ellipsis' &&
        element.getAttribute('aria-hidden') === 'true' &&
        name !== '' &&
        label.includes(name) &&
        (railNames.has(name) || railed)
      )
    }

    const root = document.documentElement
    if (root.scrollWidth > root.clientWidth + SLACK)
      findings.add(
        `the document scrolls sideways: ${root.scrollWidth} px in ${root.clientWidth} px`,
      )

    for (const element of document.body.querySelectorAll<HTMLElement>('*')) {
      if (element.closest('svg, option, script, style')) continue
      const style = getComputedStyle(element)
      const box = element.getBoundingClientRect()
      if (style.visibility === 'hidden' || box.width <= 1 || box.height <= 1) continue
      // The table is drawn with `zoom` on a wall screen, which grows a hidden one-pixel box of its own past the line above.
      if (element.clientWidth <= 1 && element.clientHeight <= 1) continue
      // Text for a screen reader alone also has a box of its own inside that one pixel (a hidden label's span).
      if (forTheReader(element)) continue
      if (cutPlates === 'allowed' && (standsWhole(element, style) || oneLine(element, style)))
        continue
      // basalt-ui's PanelRail stands a count off its button's corner, into the strip's own margin: nothing is cut.
      if (element.matches('[data-slot=panel-rail-strip] :has([data-slot=panel-rail-badge])'))
        continue
      // An icon button, and the box its tip stands on, has nothing to clip: what reaches past it is the button's enlarged
      // hit area.
      if (
        element.textContent!.trim() === '' &&
        element.matches('button, a, span:has(> button), span:has(> a)')
      )
        continue

      const control =
        element instanceof HTMLInputElement ||
        element instanceof HTMLSelectElement ||
        element instanceof HTMLTextAreaElement
      const text = [...element.childNodes].filter(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim() !== '',
      )

      // A control's placeholder or shown option is no DOM text: measure it against the room inside the control.
      if (control) {
        const shown =
          element instanceof HTMLSelectElement
            ? (element.selectedOptions[0]?.text ?? '')
            : element.value === ''
              ? element.placeholder
              : ''
        const room =
          element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
        if (widthOf(shown, style) > room + SLACK)
          findings.add(`${nameOf(element)}: "${shown}" is clipped in its control`)
      }

      // Chrome can keep the scroll size of children that have since slid inwards by a transform (a table's cards after the
      // viewport changed): a clipping box that reports more than it holds is laid out anew before it is believed.
      if (
        (clips(style.overflowX) || clips(style.overflowY)) &&
        (element.scrollWidth > element.clientWidth + SLACK ||
          element.scrollHeight > element.clientHeight + SLACK)
      ) {
        const was = element.style.paddingBottom
        element.style.paddingBottom = '1px'
        void element.getBoundingClientRect()
        element.style.paddingBottom = was
      }

      // The box's own content wider or, where it clips, taller than the box.
      const wide = element.scrollWidth > element.clientWidth + SLACK
      if (!control && element.clientWidth > 0 && wide && !scrolls(style.overflowX)) {
        const kind =
          style.textOverflow === 'ellipsis'
            ? 'ellipsised'
            : clips(style.overflowX)
              ? 'clipped'
              : 'wider than its box'
        findings.add(
          `${nameOf(element)}: ${kind} (${element.scrollWidth} px in ${element.clientWidth} px)`,
        )
      }
      // The box around a sheet at a lower rest is taller than the screen by the part pushed under it, and no more.
      const popup = element.querySelector(':scope > [data-slot=sheet-content]')
      const lowered =
        popup !== null &&
        element.scrollHeight - element.clientHeight <=
          parseFloat(getComputedStyle(popup).getPropertyValue('--drawer-snap-point-offset')) + SLACK
      // The lowest plates of a phone's felt keep a 44 px hit area, which reaches past the box by less than half of it.
      const hitArea =
        element.matches('[data-testid=phone-felt] section') &&
        element.scrollHeight - element.clientHeight < 22
      if (
        !hitArea &&
        !lowered &&
        clips(style.overflowY) &&
        element.scrollHeight > element.clientHeight + SLACK
      )
        if (element.textContent!.trim() !== '' && element.clientHeight > 1)
          findings.add(
            `${nameOf(element)}: clipped (${element.scrollHeight} px in ${element.clientHeight} px of height)`,
          )

      // Text that leaves the screen, or the nearest box that clips it.
      let holder = element.parentElement
      while (holder !== null && holder !== document.body) {
        if (clips(getComputedStyle(holder).overflowX)) break
        if (scrolls(getComputedStyle(holder).overflowX)) break
        holder = holder.parentElement
      }
      if (
        holder !== null &&
        holder !== document.body &&
        scrolls(getComputedStyle(holder).overflowX)
      )
        continue
      const edge =
        holder === null || holder === document.body ? null : holder.getBoundingClientRect()
      const left = Math.max(0, edge?.left ?? 0)
      const right = Math.min(root.clientWidth, edge?.right ?? root.clientWidth)
      const rects = control
        ? [box]
        : text.flatMap((node) => {
            const range = document.createRange()
            range.selectNodeContents(node)
            return [...range.getClientRects()]
          })
      if (rects.some((rect) => rect.right > right + SLACK || rect.left < left - SLACK))
        findings.add(`${nameOf(element)}: leaves ${edge === null ? 'the screen' : 'its box'}`)

      // A label wider than the box around it: a button that does not wrap in a narrow column.
      const parent = element.parentElement
      if (parent !== null && parent !== document.body && style.position === 'static') {
        const around = parent.getBoundingClientRect()
        const outer = getComputedStyle(parent)
        const labelled = control || text.length > 0
        if (labelled && outer.display !== 'inline' && outer.display !== 'contents')
          if (box.width > around.width + SLACK && !scrolls(outer.overflowX))
            findings.add(
              `${nameOf(element)}: wider than its box (${Math.round(box.width)} px in ${Math.round(around.width)} px)`,
            )
      }
    }
    return [...findings]
  }, options.cutPlates ?? 'allowed')
}
