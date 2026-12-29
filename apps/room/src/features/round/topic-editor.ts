/**
 * The key of "edit the topic" reaches the bar of its own room: a command is given the room and nothing of the bar. The
 * room is named by its `send`, one function for as long as the room is open.
 */
const editors = new WeakMap<object, () => void>()

export function onEditTopic(room: object, open: () => void): () => void {
  editors.set(room, open)
  return () => void editors.delete(room)
}

export function editTopic(room: object): void {
  const open = () => editors.get(room)?.()
  // upstream:issue_12825: the palette runs a command before its dialog has handed the focus back, and a field opened now
  // loses it to the card that had it, which closes the field. So it opens once the palette's search has let go.
  const focused = document.activeElement
  if (focused?.closest('[data-slot="command-palette"]'))
    focused.addEventListener('blur', () => setTimeout(open), { once: true })
  else open()
}
