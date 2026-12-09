/**
 * What a failed matcher prints of a DOM value. Bun prints a failing `expect(element).toBeNull()` with its object
 * inspector, which follows every property: an element of a mounted React tree holds its fibres and so the app's state, and
 * the print took 70 s and reached 57 GiB on 2026-12-08. A DOM value inspects as one line instead.
 *
 * Called by the DOM registration of each test tree that mounts one (`apps/room/test/dom.ts`, `packages/table/test/dom.ts`),
 * after the window exists. Idempotent.
 */
const INSPECT = Symbol.for('nodejs.util.inspect.custom')

/** A DOM class with a prototype to describe. */
interface DomClass {
  readonly prototype: object
}

/** The classes whose values reach a matcher: nodes, lists of them, the window, events and a style. */
const classes = (): readonly DomClass[] =>
  [
    globalThis.Node,
    globalThis.NodeList,
    globalThis.HTMLCollection,
    globalThis.Window,
    globalThis.Event,
    globalThis.CSSStyleDeclaration,
  ].filter((candidate) => candidate !== undefined)

/** `<div data-testid="seat">`, a text node as its text, anything else as its class. */
export function describeDom(value: unknown): string {
  if (value instanceof Element) {
    const testId = value.getAttribute('data-testid')
    return testId === null ? `<${value.localName}>` : `<${value.localName} data-testid="${testId}">`
  }
  if (value instanceof Node) return `[${value.constructor.name}]`
  const list = value as { length?: number; constructor: { name: string } }
  return typeof list.length === 'number'
    ? `[${list.constructor.name} of ${list.length}]`
    : `[${list.constructor.name}]`
}

export function shortenDomInspection(): void {
  for (const domClass of classes()) {
    Object.defineProperty(domClass.prototype, INSPECT, {
      configurable: true,
      value(this: unknown) {
        return describeDom(this)
      },
    })
  }
}
