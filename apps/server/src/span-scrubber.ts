import type {
  ReadableSpan,
  SpanProcessor,
} from '@opentelemetry/sdk-trace-base';

// The privacy policy (apps/web imprint page) says spans hold no IP addresses and
// no request headers. @elysiajs/opentelemetry records those, plus request and
// response bodies, cookies and the query string (/ws carries the username), and
// has no option to turn any of it off. So they are removed here, before export.
const DROPPED_KEYS = new Set([
  'http.request.body',
  'http.response.body',
  'http.request.cookie',
  'client.address',
  'url.query',
]);

// Both directions: a response header may echo what the request sent.
const DROPPED_PREFIXES = ['http.request.header.', 'http.response.header.'];

export class ScrubbingSpanProcessor implements SpanProcessor {
  constructor(private readonly next: SpanProcessor) {}

  onStart(...args: Parameters<SpanProcessor['onStart']>): void {
    this.next.onStart(...args);
  }

  onEnd(span: ReadableSpan): void {
    const { attributes } = span;
    for (const key of Object.keys(attributes)) {
      if (
        DROPPED_KEYS.has(key) ||
        DROPPED_PREFIXES.some((prefix) => key.startsWith(prefix))
      ) {
        delete attributes[key];
      }
    }

    const url = attributes['url.full'];
    if (typeof url === 'string') {
      attributes['url.full'] = url.replace(/[?#].*$/s, '');
    }

    this.next.onEnd(span);
  }

  forceFlush(): Promise<void> {
    return this.next.forceFlush();
  }

  shutdown(): Promise<void> {
    return this.next.shutdown();
  }
}
