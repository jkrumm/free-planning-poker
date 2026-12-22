// The landing page in German: every word of src/components/landing/page.astro and of its header and footer, in the
// terms of docs/v9/glossary-i18n.md. A draft until a speaker has read it (data/landing-languages.ts). The facts are
// the English page's (strings.landing.en.ts); change them together.
import type { ChromeStrings } from './strings.en.ts'
import type { LandingWords } from './strings.landing.en.ts'

export const chromeDe: ChromeStrings = {
  homeTitle: 'Planning Poker online kostenlos | Scrum Poker ohne Anmeldung',
  navLabel: 'Hauptnavigation',
  footerLabel: 'Fußzeile',
  draftLine: 'Entwurf: Diese Seite ist noch nicht veröffentlicht.',
  menuLabel: 'Menü',
  skipLabel: 'Zum Inhalt springen',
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
    glossary: {
      text: 'Glossar',
      href: '/glossary',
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
    built: {
      text: 'So ist es gebaut',
      href: '/how-it-is-built',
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
    'Kostenloses Scrum Poker: Link teilen, verdeckt abstimmen, gemeinsam aufdecken. Ohne Anmeldung, Open Source.',
  motion: { pause: 'Bewegung pausieren', play: 'Bewegung fortsetzen' },
  hero: {
    mark: 'Free-Planning-Poker.com',
    line: 'Schätze deine Story Points',
    text: 'Link teilen, losschätzen. Ohne Anmeldung, unbegrenzte Runden.',
  },
  proof: {
    users: 'Nutzer',
    estimates: 'Schätzungen',
    caption: 'Beliebt bei agilen Teams weltweit',
  },
  start: chromeDe.start,
  join: {
    heading: 'Bestehendem Raum beitreten',
    label: 'Link, Nummer oder Name',
    hint: 'Füge einen Einladungslink ein oder gib die sechsstellige Raumnummer oder den Raumnamen ein.',
    submit: 'Beitreten',
    invalid:
      'Das ist weder ein Raum-Link noch eine Raumnummer oder ein Raumname. Prüfe die Eingabe und versuche es erneut.',
  },
  back: {
    heading: 'Zurück zu …',
    href: '/room',
  },
  live: {
    tag: 'Live-Demo',
  },
  game: {
    agreed: 'Das war schon eine ganze Runde.',
    agreedNext: 'Dein Team bekommt genau diesen Tisch, in jedem Browser.',
    near: 'Fast einig.',
    nearNext: 'Entscheide dich für eine Karte oder stimme noch einmal ab.',
    split: 'Noch keine Einigkeit.',
    splitNext:
      'Wer am niedrigsten und wer am höchsten liegt, begründet zuerst die eigene Wahl, dann stimmen alle noch einmal ab.',
    noEstimate: 'In dieser Runde gibt es keine Schätzung.',
    talkNext: 'Sprecht darüber und stimmt noch einmal ab.',
  },
  play: { first: 'Runde abspielen', again: 'Noch einmal abspielen' },
  languages: 'Sprache',
  features: {
    title: 'Alles drin',
    result: {
      title: 'Die Ergebniskarte',
      text: 'Wer welche Karte gewählt hat, der Durchschnitt und wer die eigene Karte zuerst begründen sollte.',
    },
    link: {
      title: 'Ein Einladungslink',
      text: 'Öffne einen Raum und schicke den Link. Niemand braucht ein Konto.',
      host: 'free-planning-poker.com',
      path: '/room/',
      room: 'team-alpha',
    },
    decks: {
      title: 'Kartensets für jedes Team',
      text: 'Fibonacci, modifizierte Fibonacci, T-Shirt-Größen, Zweierpotenzen oder eigene Werte. Jedes Kartenset hat eine ?-Karte und eine Pausenkarte.',
      names: ['Fibonacci', 'Modifiziert', 'T-Shirt-Größen', 'Zweierpotenzen'],
    },
    topics: {
      title: 'Themen sind optional',
      text: 'Eine Runde braucht kein Thema. Tippe eins ein oder füge eine Liste ein.',
      items: ['Checkout-Wiederholungen', 'Rechnung als PDF', 'Thema ohne Titel'],
    },
    reactions: {
      title: 'Reaktionen',
      text: 'Wirf ein Emoji nach jemandem aus dem Team oder auf den Tisch.',
    },
    lock: {
      title: 'Räume mit Passwort',
      text: 'Sperre einen Raum mit einem Passwort. Der Einladungslink enthält es.',
      label: 'Passwort',
      sample: 'orbit-4821',
    },
    spectators: {
      title: 'Zuschauer',
      text: 'Schau ohne Karte zu und steig mit einem Klick in die Abstimmung ein.',
    },
    timer: {
      title: 'Timer und Auto-Aufdecken',
      text: 'Stell einen Countdown ein oder lass automatisch aufdecken, sobald alle abgestimmt haben.',
      time: '0:42',
    },
    languages: {
      title: 'Sechs Sprachen',
      text: 'Jede Person sieht den Raum in der Sprache ihres Browsers.',
    },
  },
  deck: {
    title: 'Erstelle dein eigenes Kartenset',
    text: 'Tippe bis zu 20 Karten ein. Jede Karte ist eine Zahl oder ein Kürzel (bis 8 Zeichen) mit zugehöriger Zahl.',
    field: 'Dein eigenes Kartenset',
    examples: { fruit: 'Früchte', animals: 'Tiere' },
  },
  devices: {
    title: 'Funktioniert auf jedem Gerät',
    text: 'Handy, Tablet oder Laptop: Der Tisch passt auf den Bildschirm.',
    figure: '30',
    figureText: 'Personen an einem Tisch',
  },
  tickets: {
    title: 'Tickets aus deinem Tool übernehmen',
    text: 'Füge Tickets ein oder importiere eine CSV-Datei aus Jira, Linear, Azure DevOps oder GitHub. Kopiere die Schätzungen zurück.',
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
      text: 'Die direkte Anbindung an Jira und Linear kommt nach dem Start.',
    },
  },
  open: {
    title: 'Open Source und Datenschutz',
    text: 'Der Code ist öffentlich, und ein Raum fragt nur nach einem Namen.',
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
        text: 'Keine auf der Website, keine im Raum.',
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
    text: 'Wie eine Runde läuft, welches Kartenset passt und was zu tun ist, wenn die Stimmen auseinandergehen.',
    link: { text: 'Leitfaden lesen', href: '/guide' },
    chapters: [
      {
        text: 'Eine Runde, Schritt für Schritt',
        href: '/guide#a-planning-poker-round-step-by-step',
      },
      { text: 'Kartensets und Skalen', href: '/guide#decks-and-scales' },
      {
        text: 'Story Points, und warum nicht Stunden',
        href: '/guide#story-points-and-why-not-hours',
      },
      { text: 'Was eine Streuung bedeutet', href: '/guide#what-a-spread-means' },
      { text: 'Planning Poker remote', href: '/guide#remote-planning-poker' },
    ],
  },
  contact: {
    title: 'Melde dich bei mir',
    text: 'Feedback, eine Frage oder eine fehlende Funktion: Ich lese jede Nachricht.',
    ways: [
      {
        icon: 'mail',
        text: 'Schreib mir',
        note: 'Kontaktformular, ich antworte selbst',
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
        note: 'Was als Nächstes kommt, was neu ist',
        href: '/roadmap',
      },
    ],
  },
  compare: {
    heading: 'Planning Poker im Vergleich',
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
        account: 'Zum Starten nötig',
        rounds: '10 Meetings im Monat',
        ads: 'Keine außerhalb von Meetings gesehen',
        cookies: 'Ja, Tracking durch Dritte',
        seats: 'Unbegrenzt viele Nutzer je Team',
      },
      planitpoker: {
        account: 'Optional',
        rounds: 'Unbegrenzt',
        ads: 'Keine gesehen',
        cookies: 'Sitzungs-Cookies',
        seats: '7',
      },
      'planning-poker-online': {
        account: 'Keines',
        rounds: '9 Runden pro Partie',
        ads: 'Keine gesehen; Werbe-Tracker',
        cookies: 'Ja, mit Banner',
        seats: 'Unbegrenzt',
      },
      'planningpoker-live': {
        account: 'Keines',
        rounds: '1 Credit je Raum',
        ads: 'Bei den Start-Credits',
        cookies: 'Ja, Google Analytics',
        seats: 'Unbegrenzt',
      },
      scrumpokerplay: {
        account: 'Keines',
        rounds: 'Keine Grenze genannt',
        ads: 'Keine gesehen',
        cookies: 'Ein Cookie je Raum',
        seats: '50',
      },
      theplanningpoker: {
        account: 'Keines',
        rounds: 'Unbegrenzt',
        ads: 'Keine gesehen',
        cookies: 'Google Analytics, bei Zustimmung',
        seats: '30, Zuschauer inklusive',
      },
    },
  },
  demo: {
    room: 'Team Alpha',
    you: 'Du',
    game: [
      'Tippfehler in der Begrüßungsmail beheben',
      'Sprintbericht als CSV exportieren',
      'Anmeldung mit einem Google-Konto',
    ],
    topic: 'Checkout: mit gespeicherter Karte bezahlen',
    queue: ['Sprintbericht als CSV exportieren', 'Dunkelmodus für die Einstellungen'],
    topics: {
      result: 'Suche nach Kundennummer',
      phone: 'Onboarding-E-Mails für neue Teams',
    },
  },
  close: {
    title: 'Link teilen, losschätzen',
    text: 'Ohne Anmeldung, unbegrenzte Runden, Open Source.',
  },
}
