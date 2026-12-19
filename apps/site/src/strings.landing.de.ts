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
    analytics: {
      text: 'Analytics',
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
  motion: { pause: 'Bewegung pausieren', play: 'Bewegung fortsetzen' },
  hero: {
    title: 'Free Planning Poker',
    text: 'Schätze Storypoints mit deinem Team in Sekunden. Ohne Anmeldung, ohne Werbung, Open Source.',
    hint: 'Wähle unten eine Karte und spiel eine Runde mit drei Teammitgliedern.',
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
    title: 'Was der Raum kann',
    text: 'Alles, was ein Refinement braucht, von der ersten Karte bis zum CSV-Export.',
    result: {
      title: 'Die Ergebniskarte',
      text: 'Wer welche Karte gespielt hat, der Durchschnitt und wer zuerst erklären sollte.',
    },
    phone: {
      title: 'Fürs Handy gemacht',
      text: 'Ein echter Tisch im Handy: Wähle eine Karte und spiel gleich hier eine Runde.',
    },
    tracker: {
      title: 'Themen aus deinem Tracker',
      text: 'Füge Ticket-Schlüssel oder Links ein oder importiere den CSV-Export aus Jira, Linear, GitHub oder Azure DevOps. Der Raum behält Schlüssel und Link.',
      items: [
        'FPP-214 Checkout-Wiederholungen',
        'FPP-215 Rechnung als PDF',
        'FPP-216 SSO-Anmeldung',
        'FPP-217 Dunkelmodus',
      ],
      note: 'Ergebnisse nimmst du als Markdown oder CSV mit.',
      link: { text: 'So kommen Themen in den Raum', href: '/docs/topics' },
    },
    reactions: {
      title: 'Reaktionen',
      text: 'Wirf ein Emoji zu jemandem im Team oder auf den Tisch.',
    },
    lock: {
      title: 'Räume mit Passwort',
      text: 'Sperre einen Raum mit einem Passwort. Der Einladungslink enthält es.',
      label: 'Passwort',
    },
    decks: {
      title: 'Flexible Kartensätze',
      text: 'Fibonacci, T-Shirt-Größen, Zweierpotenzen oder eigene Karten.',
      names: ['Fibonacci', 'T-Shirt-Größen', 'Zweierpotenzen'],
    },
    more: [
      {
        time: '0:42',
        title: 'Timer und Auto-Aufdecken',
        text: 'Runden enden pünktlich, die Karten drehen sich von selbst.',
      },
      { title: 'Zuschauer', text: 'Dem Tisch ohne Karte zusehen.' },
      { title: 'Wert festlegen', text: 'Die Schätzung zum Thema abschließen.' },
      { title: 'Auswertung', text: 'Runden, Einigkeit und Streuung je Sitzung.' },
      {
        title: 'Export und Kopieren',
        text: 'Kopiere die Zusammenfassung als Markdown oder exportiere sie als CSV.',
      },
    ],
    languages: { title: 'Sechs Sprachen', text: 'Der Raum folgt der Browsersprache jeder Person.' },
  },
  privacy: {
    title: 'Deine Privatsphäre ist geschützt',
    text: 'Ohne Konto, ohne Werbung, wir setzen keine Cookies, und keine Karte verlässt den Server vor dem Aufdecken.',
    policy: { text: 'Datenschutzerklärung', href: '/privacy' },
    source: { text: 'Quellcode auf GitHub', href: 'https://github.com/jkrumm/free-planning-poker' },
    items: [
      { icon: 'user', title: 'Ohne Anmeldung', text: 'Raum öffnen und den Link teilen.' },
      {
        icon: 'cookie',
        title: 'Wir setzen keine Cookies',
        text: 'Nichts zu bestätigen, also kein Banner.',
      },
      {
        icon: 'ban',
        title: 'Ohne Werbung',
        text: 'Nichts auf der Seite verkauft deine Aufmerksamkeit.',
      },
      {
        icon: 'eye',
        title: 'Verdeckte Stimmen',
        text: 'Keine Karte verlässt den Server vor dem Aufdecken.',
      },
      { icon: 'code', title: 'Open Source', text: 'Jede Zeile ist auf GitHub öffentlich.' },
    ],
  },
  guide: {
    title: 'Leitfaden zum Planning Poker',
    text: 'Wie Storypoints und Planning Poker einem Team helfen, sich auf eine Schätzung zu einigen.',
    link: { text: 'Leitfaden lesen', href: '/guide' },
    chapters: [
      {
        text: 'Eine Runde, Schritt für Schritt',
        href: '/guide#a-planning-poker-round-step-by-step',
      },
      { text: 'Kartensätze und Skalen', href: '/guide#decks-and-scales' },
      {
        text: 'Storypoints, und warum nicht Stunden',
        href: '/guide#story-points-and-why-not-hours',
      },
      { text: 'Was eine Streuung bedeutet', href: '/guide#what-a-spread-means' },
      { text: 'Planning Poker aus der Ferne', href: '/guide#remote-planning-poker' },
    ],
  },
  contact: {
    title: 'Schreib uns',
    text: 'Feedback, eine Frage oder eine fehlende Funktion: Wir lesen jede Nachricht.',
    ways: [
      {
        icon: 'mail',
        text: 'Nachricht senden',
        note: 'Das Kontaktformular, ein Mensch antwortet',
        href: '/contact',
      },
      {
        icon: 'code',
        text: 'Issue eröffnen',
        note: 'Ein Fehler oder eine Funktion, auf GitHub',
        href: 'https://github.com/jkrumm/free-planning-poker/issues',
      },
      {
        icon: 'map',
        text: 'Roadmap ansehen',
        note: 'Was als Nächstes kommt und was gerade kam',
        href: '/roadmap',
      },
    ],
  },
  compare: {
    heading: 'Kostenlose Tarife im Vergleich',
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
  close: {
    title: 'Deine nächste Schätzung beginnt hier',
    text: 'Ein Klick, ein Link zum Teilen.',
  },
}
