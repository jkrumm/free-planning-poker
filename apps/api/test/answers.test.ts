/**
 * The answer types the browser modules read (`@fpp/room-core/http`) are held equal to the routes' TypeBox schemas.
 * The check is `tsc`'s, in `make check-fast`: a drift fails to compile. The committed OpenAPI document holds the wire.
 */
import type * as shared from '@fpp/room-core/http'
import { expectTypeOf, test } from 'bun:test'
import type { SummaryShape } from '../src/http/history.ts'
import type { CreatedShape, LookupShape } from '../src/http/rooms.ts'
import type { StatsBody, StatsHistoryBody, TrafficBody } from '../src/http/stats.ts'

test('the shared answer types are the types of the route schemas', () => {
  expectTypeOf<shared.RoomCreatedBody>().toEqualTypeOf<CreatedShape>()
  expectTypeOf<shared.RoomLookupBody>().toEqualTypeOf<LookupShape>()
  expectTypeOf<shared.StatsBody>().toEqualTypeOf<StatsBody>()
  expectTypeOf<shared.StatsHistoryBody>().toEqualTypeOf<StatsHistoryBody>()
  expectTypeOf<shared.TrafficBody>().toEqualTypeOf<TrafficBody>()
  expectTypeOf<shared.SummaryBody>().toEqualTypeOf<SummaryShape>()
})
