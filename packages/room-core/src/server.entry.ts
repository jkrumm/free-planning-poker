/**
 * `@fpp/room-core/server`: the room's rules. `step` changes a room; `project` gives a seat its view;
 * `createRoomRuntime` runs rooms behind the ports of `runtime/ports.ts`.
 */
export { DEFAULT_SETTINGS, initialState, step } from './room.ts'
export { project } from './project.ts'
export { buildDecidedFromCounts, buildRevealedFromCounts } from './result.ts'
export { createRoomRuntime } from './runtime/runtime.ts'
export type { AccessChange, RoomRuntime, RuntimeOptions } from './runtime/runtime.ts'
export type * from './runtime/ports.ts'
export { RUNTIME_LIMITS } from './runtime/limits.ts'
export type { RoomSnapshot } from './runtime/snapshot.ts'
