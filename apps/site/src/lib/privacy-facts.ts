// Every figure the page /privacy states, with where it comes from. A fact backed by a constant names the constant, and
// privacy-facts.test.ts reads that constant; a fact backed by a document keeps a quote that test finds in the document,
// so a change on either side fails a check instead of leaving the page wrong.

const holds = 'apps/api/src/core/holds.ts'
const traffic = 'apps/api/src/core/traffic.ts'
const architecture = 'docs/v9/ARCHITECTURE.md'

export type PrivacyFact = {
  /** The words the English page prints. */
  words: string
  /** The words the German page prints for the figure, in the case its sentence needs: the dative after 'nach' (13 Monaten), the accusative where a duration answers 'wie lange' (drei Monate). */
  de: string
  /** Where the figure is defined, as a path from the repository root. */
  file: string
  /** The name of the exported constant, when a constant holds the figure. */
  constant?: string
  /** What the constant holds, as the file spells it. */
  literal?: string
  /** A sentence of the document that states the figure, copied exactly. */
  quote?: string
  /** The section of the document, for the table in the pull request. */
  section?: string
}

export const privacyFacts = {
  numberHold: {
    words: 'three months',
    de: 'drei Monate',
    file: holds,
    constant: 'NUMBER_HOLD',
    literal: '3 months',
    section: 'ARCHITECTURE.md, Room model',
  },
  nameHold: {
    words: 'six months',
    de: 'sechs Monate',
    file: holds,
    constant: 'NAME_HOLD',
    literal: '6 months',
    section: 'ARCHITECTURE.md, Room model',
  },
  snapshotTtl: {
    words: 'six hours',
    de: 'sechs Stunden',
    file: holds,
    constant: 'SNAPSHOT_TTL_MS',
    literal: '6 * 60 * 60 * 1000',
    section: 'ARCHITECTURE.md, Server (Expiry)',
  },
  visitorRetention: {
    words: '13 months',
    de: '13 Monaten',
    file: holds,
    constant: 'VISITOR_DAY_RETENTION',
    literal: '13 months',
    section: 'ARCHITECTURE.md, Data model (visitor_day)',
  },
  trafficMinimum: {
    words: 'ten',
    de: 'zehn',
    file: traffic,
    constant: 'LIST_MINIMUM',
    literal: '10',
    section: 'ARCHITECTURE.md, HTTP API (GET /stats/traffic)',
  },
  recentDropped: {
    words: 'six months',
    de: 'sechs Monaten',
    file: architecture,
    quote: 'an unpinned one dropped after six months without a visit',
    section: 'Client (storage keys)',
  },
  umamiSession: {
    words: 'monthly',
    de: 'monatlich',
    file: architecture,
    quote: 'Umami keeps its session that rotates monthly',
    section: 'Measurement (Umami)',
  },
  errorSession: {
    words: 'one page load',
    de: 'die Dauer eines Seitenaufrufs',
    file: architecture,
    quote: 'a session id that lives in memory for one page load',
    section: 'Measurement (browser telemetry)',
  },
  accessAttempts: {
    words:
      'sixty wrong attempts within a minute on one room, or five from one IP address (an IPv6 network counts as one)',
    de: 'sechzig falschen Versuchen innerhalb einer Minute in einem Raum oder fünf von einer IP-Adresse (ein IPv6-Netz zählt als eine)',
    file: architecture,
    quote:
      'After sixty wrong attempts within a minute on one room, or five from one client, further attempts are refused for a minute.',
    section: 'Room model (access)',
  },
  errorReportRetention: {
    words: '30 days',
    de: '30 Tagen',
    file: architecture,
    quote: 'Browser error reports are deleted after 30 days.',
    section: 'Measurement (retention on the host)',
  },
  requestRecordRetention: {
    words: '30 days',
    de: '30 Tagen',
    file: architecture,
    quote: 'Server logs and traces in ClickStack are deleted after 30 days.',
    section: 'Measurement (retention on the host)',
  },
  accessLogCap: {
    words: '30 MB',
    de: '30 MB',
    file: architecture,
    quote: "the proxy's access log is capped at 30 MB, three files of 10 MB, not by days",
    section: 'Measurement (retention on the host)',
  },
  sentMailRetention: {
    words: '30 days',
    de: '30 Tagen',
    file: architecture,
    quote: 'The mail gateway deletes the mails it rendered after 30 days.',
    section: 'Measurement (retention on the host)',
  },
  submissionRecordRetention: {
    words: '180 days',
    de: '180 Tagen',
    file: architecture,
    quote: 'Its submission and send records are deleted after 180 days.',
    section: 'Measurement (retention on the host)',
  },
} as const satisfies Record<string, PrivacyFact>
