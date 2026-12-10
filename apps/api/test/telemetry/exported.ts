/**
 * What the content tests read: basalt-server's recording of the spans, log records and metric points the API emits
 * through the global providers, the structured lines beside them, and the search for the strings a test planted.
 */
import { recordingTelemetry } from 'basalt-server/test'

type Recording = ReturnType<typeof recordingTelemetry>

export type Exported = {
  readonly spans: Recording['spans']
  readonly logs: Recording['logs']
  readonly metrics: Awaited<ReturnType<Recording['metrics']>>
  /** The structured lines written for warnings and errors. */
  readonly lines: readonly string[]
}

/** Starts recording. Call it before the telemetry under test is created: an instrument made earlier stays silent. */
export function recordExports() {
  const recording = recordingTelemetry()
  const lines: string[] = []
  return {
    /** Pass as the facade's `lines`. */
    line: (line: string) => {
      lines.push(line)
    },
    /** Collects the metric points, ends the recording and returns everything it holds. */
    async exported(): Promise<Exported> {
      const metrics = await recording.metrics()
      recording.stop()
      return { spans: recording.spans, logs: recording.logs, metrics, lines }
    },
  }
}

/** The markers found anywhere in what was exported: a key, a value, a name, a body, a line; case does not hide one. */
export function leaksIn(exported: Exported, markers: readonly string[]): string[] {
  const text = JSON.stringify(exported).toLowerCase()
  return markers.filter((marker) => text.includes(marker.toLowerCase()))
}
