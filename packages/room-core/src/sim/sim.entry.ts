/**
 * `@fpp/room-core/sim`: deterministic context for tests, the in-memory adapters of the runtime's ports, the seeded
 * scheduler and network, the bots, the invariants, `simulate`, which plays one seeded session, `playScript`,
 * which plays a scripted one for the table arena, and `simWorld`, a room for harnesses with clients of their own.
 */
export { EPOCH, seededClock } from './clock.ts'
export type { SeededClock } from './clock.ts'
export { random } from './random.ts'
export type { Random } from './random.ts'
export { scheduler } from './scheduler.ts'
export type { Scheduler } from './scheduler.ts'
export { sha256 } from './sha256.ts'
export {
  memoryHistory,
  memoryIds,
  memorySecrets,
  memoryStore,
  telemetryRecorder,
} from './adapters.ts'
export type { MemoryHistory, MemoryStore, TelemetryRecorder } from './adapters.ts'
export type { Moment } from './moments.ts'
export { network, PROFILES } from './network.ts'
export type { Client, Link, Network, Observer, Profile } from './network.ts'
export type { Bot, BotKind, BotWorld } from './bots.ts'
export { checker } from './invariants.ts'
export type { Checker, Stats } from './invariants.ts'
export { replayCommand, simulate } from './simulate.ts'
export { playScript } from './scenario.ts'
export { SIM_ADDRESS, SIM_ROOM, simSocket, simWorld } from './world.ts'
export type { SimSocket } from './world.ts'
export type { Script, ScriptAction, ScriptFrame, ScriptFx, ScriptStep } from './scenario.ts'
export type { SimOptions, SimResult } from './simulate.ts'
