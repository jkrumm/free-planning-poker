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
  builtWith: 'Gebaut mit {basalt} und {rollhook}',
  backToTop: 'Nach oben',
  vs: {
    indexTitle: 'Vergleiche',
    href: '/vs',
  },
}

export const landingDe: LandingWords = {
  description:
    'Free-Planning-Poker.com: Storypoints einfach schätzen. Teile einen Link und schätze. Ohne Anmeldung, unbegrenzte Runden, Open Source.',
  motion: { pause: 'Bewegung pausieren', play: 'Bewegung fortsetzen' },
  hero: {
    mark: 'Free-Planning-Poker.com',
    line: 'Schätze deine Storypoints einfach',
    text: 'Teile einen Link und schätze. Ohne Anmeldung, unbegrenzte Runden.',
  },
  proof: {
    users: 'Nutzer',
    estimates: 'Schätzungen',
    caption: 'Beliebt bei agilen Teams weltweit',
  },
  start: chromeDe.start,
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
  live: {
    tag: 'Live-Demo',
    auto: {
      label: 'Demo',
      line: 'Die Demo läuft von allein, bis du eingreifst.',
      take: 'Platz nehmen',
    },
  },
  game: {
    topicOf: 'Thema {no} von {count}',
    pick: 'Wähle deine Karte zum Abstimmen.',
    agreed: 'Das ist eine ganze Runde.',
    agreedNext: 'Dein Team bekommt genau diesen Tisch, aus jedem Browser.',
    near: 'Fast einig.',
    nearNext: 'Entscheide dich für eine Karte oder stimme noch einmal ab.',
    split: 'Noch keine Einigkeit.',
    splitNext:
      'Zuerst erklären die niedrigste und die höchste Karte, dann stimmen alle noch einmal ab.',
    noEstimate: 'In dieser Runde gibt es keine Schätzung.',
    talkNext: 'Sprich darüber und stimme dann noch einmal ab.',
    start: { text: 'Echten Tisch starten', href: chromeDe.start.href },
    skip: 'Runde überspringen: echten Tisch starten',
    sound: 'Ton',
  },
  play: { first: 'Runde durchlaufen', again: 'Noch einmal durchlaufen' },
  languages: 'Sprache',
  features: {
    title: 'Was der Raum kann',
    text: 'Ein Tisch, alles, was ein Refinement braucht, nichts zum Einrichten.',
    result: {
      title: 'Die Ergebniskarte',
      text: 'Wer welche Karte gewählt hat, der Durchschnitt und wer zuerst erklären sollte.',
    },
    link: {
      title: 'Ein Link für das ganze Team',
      text: 'Kein Konto. Raum öffnen, Link schicken, alle sind dabei.',
      host: 'free-planning-poker.com',
      path: '/room/',
      room: 'team-alpha',
    },
    decks: {
      title: 'Kartensätze für jedes Team',
      text: 'Fibonacci, modifizierte Fibonacci, T-Shirt-Größen, Zweierpotenzen oder eigene Werte. Jeder Kartensatz hat eine ?-Karte und eine Pausenkarte.',
      names: ['Fibonacci', 'Modifiziert', 'T-Shirt-Größen', 'Zweierpotenzen'],
    },
    topics: {
      title: 'Themen, wenn du willst',
      text: 'Eine Runde braucht kein Thema. Tippe eins ein oder füge eine Liste ein.',
      items: ['Checkout-Wiederholungen', 'Rechnung als PDF', 'Unbenanntes Thema'],
    },
    reactions: {
      title: 'Reaktionen',
      text: 'Wirf ein Emoji zu jemandem im Team oder auf den Tisch.',
    },
    lock: {
      title: 'Räume mit Passwort',
      text: 'Sperre einen Raum mit einem Passwort. Der Einladungslink enthält es.',
      label: 'Passwort',
      sample: 'orbit-4821',
    },
    spectators: {
      title: 'Zuschauer',
      text: 'Schau dem Tisch ohne Karte zu. Mit einem Schritt wieder abstimmen.',
    },
    timer: {
      title: 'Timer und Auto-Aufdecken',
      text: 'Runden enden pünktlich, die Karten drehen sich von selbst.',
      time: '0:42',
    },
    languages: {
      title: 'Sechs Sprachen',
      text: 'Der Raum folgt der Browsersprache jeder Person.',
    },
  },
  deck: {
    title: 'Erstelle deinen eigenen Kartensatz',
    text: 'Tippe bis zu 20 Karten ein. Jede Karte ist eine Zahl oder ein Name von bis zu 8 Zeichen mit seiner Zahl. Die Zahl ist das, was die Statistik vergleicht.',
    field: 'Dein eigener Kartensatz',
    examples: [
      { name: 'Früchte', typed: '🫐=1 🍒=2 🍎=3 🥥=5 🍍=8 🍉=13' },
      { name: 'Tiere', typed: '🐭=1 🐰=2 🐶=3 🐴=5 🐘=8 🐋=13' },
    ],
  },
  devices: {
    title: 'Funktioniert auf jedem Gerät',
    text: 'Handy, Tablet oder Laptop: Der Tisch passt auf den Bildschirm, für bis zu 30 Personen in einem Raum.',
    figure: '30',
    figureText: 'Personen an einem Tisch',
  },
  tickets: {
    title: 'Dein Planungstool anbinden',
    text: 'Hol die Tickets aus Jira, Linear, Azure DevOps oder GitHub und bring die Schätzungen zurück.',
    from: 'Tickets aus',
    tools: ['Jira', 'Linear', 'Azure DevOps', 'GitHub'],
    in: {
      title: 'Einfügen oder importieren',
      text: 'Füge Ticket-Schlüssel oder Links ein, je Zeile einen, oder ziehe den CSV-Export deines Tools hinein. Jeder Schlüssel und Link bleibt bei seinem Thema.',
      items: [
        'FPP-214 Checkout-Wiederholungen',
        'FPP-215 Rechnung als PDF',
        'FPP-216 SSO-Anmeldung',
        'FPP-217 Dunkelmodus',
      ],
    },
    out: {
      title: 'Kopieren oder exportieren',
      text: 'Jedes Thema mit seinem Endwert: als Markdown kopieren oder als CSV exportieren.',
      formats: ['Markdown', 'CSV'],
      rows: [
        { key: 'FPP-214', value: '5' },
        { key: 'FPP-215', value: '3' },
        { key: 'FPP-216', value: '8' },
      ],
    },
    planned: {
      flag: 'Geplant',
      text: 'Verbindungen zu Jira und Linear kommen nach dem Start.',
    },
  },
  open: {
    title: 'Open Source und Datenschutz',
    text: 'Jede Zeile ist öffentlich auf GitHub. Ohne Konto, ohne Werbung, wir setzen keine Cookies, und keine Karte verlässt den Server vor dem Aufdecken.',
    items: [
      {
        icon: 'code',
        title: 'Open Source',
        text: 'Der Code liegt auf GitHub unter der Lizenz AGPL-3.0.',
      },
      {
        icon: 'map',
        title: 'Selbst betreiben',
        text: 'Betreibe deine eigene Kopie auf deinem eigenen Server.',
      },
      { icon: 'user', title: 'Ohne Konto', text: 'Raum öffnen und den Link teilen.' },
      {
        icon: 'cookie',
        title: 'Wir setzen keine Cookies',
        text: 'Nichts zu bestätigen, also kein Banner.',
      },
      {
        icon: 'eye',
        title: 'Verdeckte Stimmen',
        text: 'Keine Karte verlässt den Server vor dem Aufdecken.',
      },
      {
        icon: 'ban',
        title: 'Ohne Werbung',
        text: 'Nichts auf der Seite verkauft deine Aufmerksamkeit.',
      },
    ],
    links: [
      { text: 'Quellcode auf GitHub', href: 'https://github.com/jkrumm/free-planning-poker' },
      { text: 'Selbst hosten', href: '/self-hosting' },
      { text: 'Datenschutzerklärung', href: '/privacy' },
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
    title: 'Melde dich bei mir',
    text: 'Feedback, eine Frage oder eine fehlende Funktion: Ich lese jede Nachricht.',
    ways: [
      {
        icon: 'mail',
        text: 'Schreib mir',
        note: 'Das Kontaktformular, von mir beantwortet',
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
    columns: {
      tool: 'Tool',
      account: 'Konto',
      rounds: 'Runden',
      ads: 'Werbung',
      cookies: 'Cookies',
      seats: 'Personen je Raum',
    },
    ours: {
      account: 'Keines',
      rounds: 'Unbegrenzt',
      ads: 'Keine',
      cookies: 'Wir setzen keine',
      seats: '30 Personen',
    },
    tools: {
      kollabe: {
        account: 'Zum Beitreten keines',
        rounds: '4 Meetings im Monat',
        ads: 'Keine Werbung',
        cookies: 'Ja, Microsoft Clarity',
        seats: '10',
      },
      parabol: {
        account: 'Anmeldung zum Start',
        rounds: '10 Meetings im Monat',
        ads: 'Keine Angabe',
        cookies: 'Ja, Tracking durch Dritte',
        seats: 'Je Raum keine Angabe',
      },
      planitpoker: {
        account: 'Optional',
        rounds: 'Unbegrenzt',
        ads: 'Keine Angabe',
        cookies: 'Sitzungs-Cookies',
        seats: '7',
      },
      'planning-poker-online': {
        account: 'Keines',
        rounds: '9 Runden pro Partie',
        ads: 'Keine Angabe',
        cookies: 'Ja, mit Banner',
        seats: 'Unbegrenzt',
      },
      'planningpoker-live': {
        account: 'Keines',
        rounds: '1 Credit je Raum',
        ads: 'Bei Start-Credits',
        cookies: 'Ja, Google Analytics',
        seats: 'Unbegrenzt',
      },
      scrumpokerplay: {
        account: 'Keines',
        rounds: 'Keine Grenze genannt',
        ads: 'Keine Angabe',
        cookies: 'Ein Cookie je Raum',
        seats: '50',
      },
      theplanningpoker: {
        account: 'Keines',
        rounds: 'Unbegrenzt',
        ads: 'Keine Angabe',
        cookies: 'Google Analytics, bei Zustimmung',
        seats: '30, Zuschauer inklusive',
      },
    },
  },
  demo: {
    room: 'Team Alpha',
    you: 'Du',
    game: [
      'Tippfehler in der Begrüßungsmail',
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
    title: 'Teile einen Link und schätze',
    text: 'Ohne Anmeldung, unbegrenzte Runden, Open Source.',
  },
}
