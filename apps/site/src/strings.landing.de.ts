// The landing page in German: every word of src/components/landing/page.astro and of its header and footer, in the
// terms of docs/v9/glossary-i18n.md. A draft until a speaker has read it (data/landing-languages.ts). The facts are
// the English page's (strings.landing.en.ts); change them together.
import type { ChromeStrings } from './strings.en.ts'
import type { LandingWords } from './strings.landing.en.ts'

export const chromeDe: ChromeStrings = {
  homeTitle: 'Free Planning Poker Online | Ohne Anmeldung',
  navLabel: 'Hauptnavigation',
  footerLabel: 'Fußzeile',
  draftLine: 'Entwurf: Diese Seite ist noch nicht veröffentlicht.',
  menuLabel: 'Menü',
  theme: {
    group: 'Farbschema',
    options: {
      light: 'Hell',
      dark: 'Dunkel',
      auto: 'System',
    },
  },
  start: {
    text: 'Planung starten',
    href: '/room/new',
  },
  pages: {
    guide: {
      text: 'Leitfaden',
      href: '/guide',
    },
    docs: {
      text: 'Doku',
      href: '/docs',
    },
    statistics: {
      text: 'Statistiken',
      href: '/analytics',
    },
    roadmap: {
      text: 'Roadmap',
      href: '/roadmap',
    },
    selfHosting: {
      text: 'Selbst hosten',
      href: '/self-hosting',
    },
    contact: {
      text: 'Kontakt',
      href: '/contact',
    },
    about: {
      text: 'Über das Projekt',
      href: '/about',
    },
    privacy: {
      text: 'Datenschutz',
      href: '/privacy',
    },
    imprint: {
      text: 'Impressum',
      href: '/imprint',
    },
  },
  repository: {
    text: 'GitHub',
    href: 'https://github.com/jkrumm/free-planning-poker',
  },
  donation: {
    text: 'Spenden',
  },
  footerColumns: {
    product: 'Produkt',
    project: 'Projekt',
    legal: 'Rechtliches',
  },
  blog: {
    text: 'Blog',
    href: '/blog',
  },
  releases: {
    text: 'Releases',
    href: 'https://github.com/jkrumm/free-planning-poker/releases',
  },
  license: {
    text: 'AGPLv3',
    href: '/imprint#license',
  },
  credit: 'Erstellt von Johannes Krumm',
  backToTop: 'Nach oben',
  vs: {
    indexTitle: 'Vergleiche',
    href: '/vs',
  },
}

export const landingDe: LandingWords = {
  description:
    'Kostenloses Planning Poker für agile Teams: Raum öffnen, Link teilen, geheim abstimmen und gemeinsam aufdecken. Ohne Konto, ohne Begrenzung der Runden, Open Source.',
  hero: {
    // Two sentences, so a wide page breaks the headline between them.
    title: 'Kostenloses Planning Poker.',
    claim: 'Ohne Konto, ohne Rundenlimit.',
    friction:
      'Für verteilte Refinements: ohne Anmeldung, ohne Werbung, ohne Cookie-Banner, und keine Karte erreicht einen Browser vor dem Aufdecken.',
  },
  // The row under the table. The figures are src/data/v1-figures.ts, filled in with their day.
  facts: {
    users: 'Menschen planten mit Version 1',
    estimations: 'Schätzungen mit Version 1',
    release: 'neueste Version, {day}',
    licence: 'Open-Source-Lizenz',
    read: 'Stand {day}',
  },
  game: {
    topicOf: 'Thema {no} von {count}',
    pick: 'Wähle deine Karte und spiel die Runde.',
    agreed: 'Das ist eine ganze Runde.',
    agreedNext: 'Dein Team spielt an genau diesem Tisch, in jedem Browser.',
    near: 'Fast einig.',
    nearNext: 'Entscheidet euch für eine Karte oder stimmt noch einmal ab.',
    split: 'Noch keine Einigkeit.',
    splitNext:
      'Zuerst erklären die niedrigste und die höchste Karte, dann stimmen alle noch einmal ab.',
    noEstimate: 'In dieser Runde gibt es keine Schätzung.',
    talkNext: 'Sprecht darüber und stimmt dann noch einmal ab.',
    start: { text: 'Echten Tisch starten', href: chromeDe.start.href },
    skip: 'Runde überspringen: echten Tisch starten',
    sound: 'Ton',
  },
  play: { first: 'Runde abspielen', again: 'Noch einmal abspielen' },
  languages: 'Sprache',
  start: {
    text: 'Planung starten',
    href: '/room/new',
  },
  join: {
    heading: 'Eingeladen? Einem Raum beitreten',
    label: 'Link, Nummer oder Name',
    hint: 'Füge einen Einladungslink ein oder tippe die sechsstellige Raumnummer oder den Raumnamen.',
    submit: 'Beitreten',
    invalid:
      'Das ist weder Raumlink noch Nummer noch Name. Prüfe die Eingabe und versuche es erneut.',
  },
  back: {
    heading: 'Zurück zu …',
    all: 'Die Räume, die du auf diesem Gerät geöffnet hast',
    href: '/room',
  },
  features: {
    table: {
      title: 'Vor dem Aufdecken sieht niemand eine Stimme.',
      text: 'Nicht einmal dein Browser. Der Server hält die Karten der anderen zurück, so steht bis zum Aufdecken keine davon in einer Nachricht an dich.',
      proof: {
        before: 'Vor dem Aufdecken: Eine Stimme nennt den Platz, nie die Karte',
        more: 'und {count} weitere, eine je Stimme',
        after: 'Beim Aufdecken: alle Karten auf einmal',
        check:
          'Prüf es selbst: Öffne einen Raum, tritt aus einem privaten Fenster als zweite Person bei, öffne in einem die Entwicklertools, wähle unter Netzwerk den Socket /api/ws/… und lies mit, während im anderen abgestimmt wird.',
        window: 'Netzwerk: /api/ws',
        captured: 'Mit diesem Skript aus einem lokalen Raum aufgezeichnet',
      },
    },
    result: {
      title: 'Die Streuung liest du zuerst.',
      text: 'Neben dem Tisch baut sich das Ergebnis auf: wie die Stimmen fallen, wie weit sie auseinanderliegen und wer welche Karte gespielt hat.',
      points: [
        'Die Streuung als Balken',
        'Jede Karte, mit den Namen der Spielenden',
        'Der Durchschnitt und der entschiedene Wert',
      ],
    },
    phone: {
      title: 'Deine Karten liegen unter dem Daumen.',
      text: 'Auf dem Handy steht der Tisch hochkant, und deine Hand wartet unten.',
      points: [
        'Karten groß genug für den Daumen',
        'Alle anderen bleiben an der Leiste',
        'Aufdecken und neu abstimmen in Reichweite',
      ],
    },
  },
  open: {
    heading: 'Alles Open Source.',
    text: 'Raum, Server und diese Seite sind öffentlich unter der AGPLv3. Lies den Code, betreibe ihn auf deinem eigenen Server oder ändere ihn.',
    links: [
      { term: 'Lizenz', text: 'AGPLv3', href: '/imprint#license' },
      {
        term: 'Quellcode',
        text: 'github.com/jkrumm/free-planning-poker',
        href: 'https://github.com/jkrumm/free-planning-poker',
      },
      { term: 'Selbst hosten', text: 'Eine Compose-Datei', href: '/self-hosting' },
    ],
    kept: {
      heading: 'Was ein Raum speichert',
      items: [
        'Die gespielten Runden: die Karte jedes Platzes nach Platznummer, die Streuung, der Endwert.',
        'Sein Name, seine Einstellungen und Themen.',
        'Namen und noch nicht aufgedeckte Stimmen, sechs Stunden nach dem letzten Ereignis.',
      ],
    },
    never: {
      heading: 'Was nie gespeichert wird',
      items: [
        'Ein Konto, eine E-Mail-Adresse oder ein Passwort.',
        'Dein Name im Verlauf, der Plätze nur nach Nummer kennt.',
        'Ein Cookie, eine Anzeige oder ein Tracker von Dritten.',
      ],
    },
    privacy: { text: 'Alle Details auf der Datenschutz-Seite', href: '/privacy' },
  },
  compare: {
    heading: 'Wo die kostenlosen Tarife enden.',
    caption: 'Kostenlose Tarife im Vergleich',
    columns: {
      tool: 'Tool',
      account: 'Konto',
      rounds: 'Runden',
      ads: 'Werbung',
      cookies: 'Cookies',
      seats: 'Personen je Raum',
      ahead: 'Uns voraus bei',
    },
    ours: {
      account: 'Keines',
      rounds: 'Unbegrenzt',
      ads: 'Keine',
      cookies: 'Wir setzen keine',
      seats: '30 Spieler',
    },
    tools: {
      kollabe: {
        account: 'Zum Beitreten keines',
        rounds: '4 Meetings im Monat',
        ads: 'Keine Werbung',
        cookies: 'Ja, Microsoft Clarity',
        seats: '10',
        ahead: 'Jira, GitHub, Azure DevOps und Linear',
      },
      parabol: {
        account: 'Anmeldung zum Start',
        rounds: '10 Meetings im Monat',
        ads: 'Keine Angabe',
        cookies: 'Ja, Tracking durch Dritte',
        seats: 'Je Raum keine Angabe',
        ahead: 'Jira, GitHub, GitLab',
      },
      planitpoker: {
        account: 'Optional',
        rounds: 'Unbegrenzt',
        ads: 'Keine Angabe',
        cookies: 'Sitzungs-Cookies',
        seats: '7',
        ahead: 'Keine Spielerbegrenzung im Premium-Tarif',
      },
      'planning-poker-online': {
        account: 'Keines',
        rounds: '9 Runden je Spiel',
        ads: 'Keine Angabe',
        cookies: 'Ja, mit Banner',
        seats: 'Unbegrenzt',
        ahead: 'Linear, Jira-Plugin',
      },
      'planningpoker-live': {
        account: 'Keines',
        rounds: '1 Credit je Raum',
        ads: 'Bei Start-Credits',
        cookies: 'Ja, Google Analytics',
        seats: 'Unbegrenzt',
        ahead: 'Apps für Zoom, Teams, Meet, Webex',
      },
      scrumpokerplay: {
        account: 'Keines',
        rounds: 'Keine Grenze genannt',
        ads: 'Keine Angabe',
        cookies: 'Ein Cookie je Raum',
        seats: '50',
        ahead: 'Team-Chat',
      },
      theplanningpoker: {
        account: 'Keines',
        rounds: 'Unbegrenzt',
        ads: 'Keine Angabe',
        cookies: 'Google Analytics nach Zustimmung',
        seats: '30, mit Zuschauern',
        ahead: 'Titel nach der Sitzung',
      },
    },
    footnote: 'Jede Zelle verlinkt die Seite, von der sie stammt, Stand {day}.',
  },
  questionsTitle: 'Was Teams vor dem Start fragen.',
  questions: [
    {
      question: 'Ist Free Planning Poker wirklich kostenlos?',
      answer:
        'Ja. Jede Funktion ist kostenlos, ohne Begrenzung der Runden oder Räume und ohne Werbung. Es gibt keinen Bezahltarif, und der Code ist Open Source.',
    },
    {
      question: 'Brauche ich ein Konto?',
      answer:
        'Nein. Öffne einen Raum und teile den Link; jede Person tippt einen Namen. Mehr wird nicht gefragt.',
    },
    {
      question: 'Muss mein Team etwas installieren?',
      answer: 'Nein. Der Link öffnet sich in einem aktuellen Browser, am Laptop oder am Handy.',
    },
    {
      question: 'Kann ich einen Raum privat halten?',
      answer:
        'Ja. Sperre ihn mit einem Passwort. Der Einladungslink enthält das Passwort; wer nur die Nummer oder den Namen hat, muss es eingeben.',
    },
    {
      question: 'Wer sieht die Stimmen?',
      answer:
        'Niemand, bis zum Aufdecken: Der Server hält jede Karte zurück. Der Verlauf speichert Karten nach Platznummer, nie nach Name.',
    },
  ],
  demo: {
    room: 'Team Alpha',
    you: 'Du',
    game: [
      'Tippfehler in der Willkommens-E-Mail beheben',
      'Sprintbericht als CSV exportieren',
      'Anmeldung mit einem Google-Konto',
    ],
    topic: 'Checkout: Mit gespeicherter Karte zahlen',
    queue: ['Sprintbericht als CSV exportieren', 'Dunkelmodus für die Einstellungen'],
    topics: {
      result: 'Suche nach Kundennummer',
      phone: 'Onboarding-E-Mails für neue Teams',
    },
  },
  band: {
    title: 'Deine nächste Schätzung beginnt hier.',
    text: 'Ein Klick, ein Link zum Teilen, kein Konto.',
  },
}
