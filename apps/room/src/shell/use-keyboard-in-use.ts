import { useEffect, useState } from 'react'

/** Keys that only change what another key does: pressed alone, they are not the keyboard in use. */
const MODIFIERS = new Set(['Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'CapsLock', 'Fn', 'OS'])

/**
 * True after a key press anywhere in the room and false again after the next pointer press. It listens in the capture
 * phase, so a key a dialog or a menu keeps for itself still counts.
 */
export function useKeyboardInUse(): boolean {
  const [inUse, setInUse] = useState(false)
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!MODIFIERS.has(event.key)) setInUse(true)
    }
    const onPointer = () => setInUse(false)
    document.addEventListener('keydown', onKey, true)
    document.addEventListener('pointerdown', onPointer, true)
    return () => {
      document.removeEventListener('keydown', onKey, true)
      document.removeEventListener('pointerdown', onPointer, true)
    }
  }, [])
  return inUse
}
