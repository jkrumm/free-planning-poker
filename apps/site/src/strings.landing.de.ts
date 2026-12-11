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
    friction: 'Ohne Anmeldung, ohne Rundenlimit, ohne Werbung, ohne Cookie-Banner, Open Source.',
  },
  // The row under the table. The figures are src/data/v1-figures.ts, filled in with their day.
  facts: {
    licence: 'AGPLv3',
    cookies: 'Kein Cookie-Banner',
    languages: 'Sechs Sprachen',
    figures:
      'Version 1: {users} Nutzer und {estimations} Schätzungen, laut free-planning-poker.com am {day}.',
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
      title: 'Vor dem Aufdecken sieht niemand eine Karte.',
      text: 'Stimmen landen verdeckt. Der Server hält jede Karte bis zum Aufdecken zurück, so zeigt nicht einmal der Netzwerk-Tab eine vorzeitig.',
    },
    result: {
      title: 'Die Streuung liest du zuerst.',
      text: 'Neben dem Tisch baut sich das Ergebnis auf: wie die Stimmen fallen, wie weit sie auseinanderliegen und wer welche Karte gespielt hat.',
    },
    round: {
      title: 'Einigkeit entscheidet das Thema von selbst.',
      text: 'Gleiche Karten sammeln sich in einem Stapel, und das nächste Thema ist dran. Bei Uneinigkeit ist die nächste Runde einen Klick entfernt.',
    },
    phone: {
      title: 'Deine Karten liegen unter dem Daumen.',
      text: 'Auf dem Handy steht der Tisch hochkant, deine Hand wartet unten, und alle anderen bleiben an der Leiste.',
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
      free: 'Kostenloser Tarif',
      ahead: 'Uns voraus bei',
    },
    ours: {
      free: '30 Spieler je Raum, keine Begrenzung für Runden oder Räume',
    },
    tools: {
      kollabe: {
        free: '10 Personen je Raum, 4 Meetings im Monat',
        ahead: 'Jira, GitHub, Azure DevOps und Linear',
      },
      parabol: {
        free: '2 Teams, 10 Meetings im Monat',
        ahead: 'Jira, GitHub, GitLab, Retrospektiven',
      },
      planitpoker: {
        free: '7 Teilnehmende',
        ahead: 'Keine Spielerbegrenzung im Premium-Tarif',
      },
      'planning-poker-online': {
        free: '9 Runden und 5 Themen pro Spiel',
        ahead: 'Keine Spielerbegrenzung, Linear',
      },
      'planningpoker-live': {
        free: '1 Credit pro Raum, 5 Credits zum Start',
        ahead: 'Apps für Zoom, Teams, Meet, Webex',
      },
    },
    footnote: 'Stand {day}, auf den eigenen Seiten jedes Tools.',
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
      question: 'Kann ich einen Raum privat halten?',
      answer:
        'Ja. Sperre ihn mit einem Passwort. Der Einladungslink enthält das Passwort; wer nur die Nummer oder den Namen hat, muss es eingeben.',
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
