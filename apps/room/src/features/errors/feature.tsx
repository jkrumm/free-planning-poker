import { defineFeature } from '../../shell/feature.ts'
import { ConnectionRecorder } from './connection.tsx'

/**
 * Browser telemetry's part in the room, with no screen: the connection's state changes. Uncaught errors are captured
 * for the whole page by `capture.ts`.
 */
export const feature = defineFeature({ id: 'errors', observer: ConnectionRecorder })
