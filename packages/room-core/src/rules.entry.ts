/**
 * `@fpp/room-core/rules`: the room's rules without the runtime around them, a sixth of the server entry's weight. The site's page
 * /how-it-is-built runs them in the browser on a room of its own; a real client never does (its entry is `/view`).
 */
export { DEFAULT_SETTINGS, initialState, step } from './room.ts'
export { project } from './project.ts'
export type { Ctx, RoomState } from './state.ts'
