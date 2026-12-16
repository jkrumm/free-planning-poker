import type { ControlHandle } from 'basalt-ui'

/** The value of a card's own control, read through a hook with a fixed name: the handle is a new object every render. */
export const useControlValue = <T>(handle: ControlHandle<T>): T => handle.useValue()[0]
