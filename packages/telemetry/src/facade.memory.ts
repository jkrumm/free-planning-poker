/**
 * In-memory telemetry for tests: an SDK of its own with in-memory exporters, handed to the server facade as its
 * `providers`, what a collector would have received as plain data, and the check that none of the strings a test
 * planted reached it (rule `telemetry.md`, the content test). Production's SDK is basalt-server's `startTelemetry`; this
 * one stays until basalt-server ships an in-memory provider.
 */
import { resourceFromAttributes } from '@opentelemetry/resources'
import {
  InMemoryLogRecordExporter,
  LoggerProvider,
  SimpleLogRecordProcessor,
} from '@opentelemetry/sdk-logs'
import {
  AggregationTemporality,
  InMemoryMetricExporter,
  MeterProvider,
  PeriodicExportingMetricReader,
} from '@opentelemetry/sdk-metrics'
import {
  BasicTracerProvider,
  InMemorySpanExporter,
  SimpleSpanProcessor,
} from '@opentelemetry/sdk-trace-base'
import type { Providers } from './facade.server.ts'
import type { ServiceName } from './names.ts'

/** Everything exported, as JSON-able data. */
export type Exported = {
  readonly spans: readonly Record<string, unknown>[]
  readonly metrics: readonly unknown[]
  readonly logs: readonly Record<string, unknown>[]
  /** The structured lines written for warnings and errors. */
  readonly lines: readonly string[]
}

export type MemoryTelemetry = {
  /** Pass as the facade's `providers`. */
  readonly providers: Providers
  /** Pass as the facade's `lines`: collects the structured lines. */
  readonly line: (line: string) => void
  /** Flushes the providers, then returns what the collector would hold. */
  readonly exported: () => Promise<Exported>
}

/** An SDK that keeps what it would export; `resource` is the resource attributes a real one would carry. */
export function memoryTelemetry(
  service: ServiceName,
  resource: Readonly<Record<string, string>> = {},
): MemoryTelemetry {
  const spans = new InMemorySpanExporter()
  const metrics = new InMemoryMetricExporter(AggregationTemporality.CUMULATIVE)
  const logs = new InMemoryLogRecordExporter()
  const lines: string[] = []
  const attributes = resourceFromAttributes(resource)
  const tracerProvider = new BasicTracerProvider({
    resource: attributes,
    spanProcessors: [new SimpleSpanProcessor(spans)],
  })
  const loggerProvider = new LoggerProvider({
    resource: attributes,
    processors: [new SimpleLogRecordProcessor({ exporter: logs })],
  })
  const meterProvider = new MeterProvider({
    resource: attributes,
    readers: [
      new PeriodicExportingMetricReader({ exporter: metrics, exportIntervalMillis: 3_600_000 }),
    ],
  })
  const flush = async () => {
    await Promise.all([
      tracerProvider.forceFlush(),
      meterProvider.forceFlush(),
      loggerProvider.forceFlush(),
    ])
  }
  return {
    providers: {
      tracer: tracerProvider.getTracer(service),
      meter: meterProvider.getMeter(service),
      logger: loggerProvider.getLogger(service),
      flush,
    },
    line: (line) => {
      lines.push(line)
    },
    async exported() {
      await flush()
      return JSON.parse(
        JSON.stringify({
          spans: spans.getFinishedSpans().map((span) => ({
            name: span.name,
            traceId: span.spanContext().traceId,
            spanId: span.spanContext().spanId,
            parentSpanId: span.parentSpanContext?.spanId,
            attributes: span.attributes,
            events: span.events,
            links: span.links,
            status: span.status,
            resource: span.resource.attributes,
            scope: span.instrumentationScope.name,
          })),
          metrics: metrics.getMetrics().map((batch) => ({
            resource: batch.resource.attributes,
            scopeMetrics: batch.scopeMetrics,
          })),
          logs: logs.getFinishedLogRecords().map((record) => ({
            body: record.body,
            severity: record.severityText,
            attributes: record.attributes,
            traceId: record.spanContext?.traceId,
            spanId: record.spanContext?.spanId,
            resource: record.resource.attributes,
          })),
          lines,
        }),
      ) as Exported
    },
  }
}

/** The markers found anywhere in what was exported: a key, a value, a name, a body, a line; case does not hide one. */
export function leaksIn(exported: Exported, markers: readonly string[]): string[] {
  const text = JSON.stringify(exported).toLowerCase()
  return markers.filter((marker) => text.includes(marker.toLowerCase()))
}
