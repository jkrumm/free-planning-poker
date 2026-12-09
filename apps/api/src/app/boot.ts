/** What `src/main.ts` needs of the services: the runtime built as a boot step, and the room server's options out of it. */
import { bootRuntime } from 'basalt-server/effect'
import type { Lifecycle } from 'basalt-server/lifecycle'
import * as Effect from 'effect/Effect'
import type { Env } from '../env.ts'
import type { RoomServerOptions } from '../ws/edge.ts'
import { ApiOptions, apiLayer, type Deps } from './compose.ts'

/**
 * Builds the layer as a boot step (a service that cannot be acquired fails the boot) and disposes it as a drain step:
 * the jobs stop, the writes still in flight land, the pool closes. Steps run in registration order, so register the
 * ones that must run before it first.
 */
export const bootApi = (
  lifecycle: Pick<Lifecycle, 'boot' | 'onDrain' | 'health'>,
  env: Env,
  deps: Deps,
): Promise<RoomServerOptions> =>
  bootRuntime(lifecycle, apiLayer(env, deps)).then((runtime) =>
    runtime.runPromise(Effect.service(ApiOptions)),
  )
