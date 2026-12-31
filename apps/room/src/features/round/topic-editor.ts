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
  editors.get(room)?.()
}
