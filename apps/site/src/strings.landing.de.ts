// The landing page in German: every word of src/components/landing/page.astro and of its header and footer, in the
// terms of docs/v9/glossary-i18n.md. A draft until a speaker has read it (data/landing-languages.ts). The facts are
// the English page's (strings.landing.en.ts); change them together.
import type { ChromeStrings } from './strings.en.ts'
import type { LandingWords } from './strings.landing.en.ts'

export const chromeDe: ChromeStrings = {
  homeTitle: 'Free Planning Poker | Schnell und einfach schätzen',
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
    'Kostenloses Planning Poker für agile Teams. Spiel direkt auf dieser Seite eine Runde, dann öffne einen Raum für dein Team: ohne Konto, ohne Begrenzung der Runden, Open Source.',
  hero: {
    title: 'Spiel eine Runde Planning Poker',
    description:
      'Drei aus deinem Team sitzen schon am Tisch. Wähl deine Karte: Niemand sieht sie, bevor alle vier Karten gemeinsam aufgedeckt werden.',
  },
  game: {
    topicOf: 'Thema {no} von {count}',
    agreed: 'Das ist schon das ganze Spiel.',
    agreedNext: 'In einem echten Raum entscheidet diese Einigkeit das Thema.',
    near: 'Fast einig.',
    nearNext: 'In einem echten Raum entscheidet ein Klick.',
    split: 'Noch keine Einigkeit.',
    splitNext:
      'In einem echten Raum erklären zuerst die niedrigste und die höchste Karte, dann stimmen alle noch einmal ab.',
    talkNext: 'In einem echten Raum sprecht ihr darüber und stimmt noch einmal ab.',
    noEstimate: 'In dieser Runde gibt es keine Schätzung.',
    start: {
      text: 'Echten Tisch starten',
      href: chromeDe.start.href,
    },
    skip: 'Runde überspringen: echten Tisch starten',
    note: 'Kostenlos, Open Source, ohne Anmeldung.',
    free: 'Weiterhin ohne Anmeldung.',
    next: 'Nächstes Thema',
    again: 'Noch einmal spielen',
    sound: 'Ton',
  },
  languages: 'Sprache',
  start: chromeDe.start,
  join: {
    heading: 'Hast du einen Link? Einem Raum beitreten',
    label: 'Raum',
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
  round: {
    heading: 'Derselbe Tisch, mit deinem Team',
    description: 'Drei Schritte von dieser Seite bis zum festgelegten Schätzwert.',
    steps: [
      {
        title: 'Tisch starten',
        text: 'Ein Klick setzt dich an den Tisch und kopiert den Einladungslink.',
      },
      {
        title: 'Link teilen',
        text: 'Dein Team öffnet ihn und tippt einen Namen. Jeder Browser geht, auch auf dem Handy.',
      },
      {
        title: 'Abstimmen, dann aufdecken',
        text: 'Deckt auf, wenn alle bereit sind, oder lasst die letzte Stimme einen kurzen Countdown starten.',
      },
    ],
  },
  open: {
    heading: 'Nichts davon musst du glauben',
    description: 'Wir haben keine Logos zu zeigen. Jede Aussage hier kannst du selbst prüfen.',
    items: [
      {
        claim: 'Open Source unter der AGPLv3',
        fact: 'Raum, API und Datenbank-Setup sind öffentlich, Zeile für Zeile.',
        link: {
          text: 'Quellcode auf GitHub',
          href: 'https://github.com/jkrumm/free-planning-poker',
        },
      },
      {
        claim: 'Du kannst es selbst betreiben',
        fact: 'Eine Compose-Datei startet Raum, API und PostgreSQL auf deinem eigenen Server.',
        link: {
          text: 'Selbst hosten',
          href: '/self-hosting',
        },
      },
      {
        claim: 'Kein Cookie und kein Banner',
        fact: 'Besuche zählt Umami ohne Cookie. Der Verlauf kennt Plätze nach Nummer, nie nach Namen.',
        link: {
          text: 'Datenschutz, in klaren Worten',
          href: '/privacy',
        },
      },
      {
        claim: 'Keine Stimme ist vor dem Aufdecken sichtbar',
        fact: 'Der Server hält jede Karte zurück, nicht einmal der Netzwerk-Tab des Browsers zeigt eine vorher.',
        link: {
          text: 'Der Code, der sie verbirgt',
          href: 'https://github.com/jkrumm/free-planning-poker/blob/master/packages/room-core/src/project.ts',
        },
      },
    ],
  },
  free: {
    heading: 'Der kostenlose Tarif ist das ganze Produkt',
    description: 'Alles, und wo es aufhört.',
    rows: [
      {
        what: 'Preis',
        detail: 'Kostenlos, ohne Testphase und ohne Werbung.',
      },
      {
        what: 'Runden und Räume',
        detail: 'Für beides keine Begrenzung.',
      },
      {
        what: 'Personen je Raum',
        detail: '30 Spieler, dazu 20 Zuschauer.',
      },
      {
        what: 'Konten',
        detail: 'Keine. Jede Person tippt einen Namen.',
      },
      {
        what: 'Kartensätze',
        detail:
          'Fibonacci, modifizierte Fibonacci, T-Shirt-Größen und Zweierpotenzen, mit Enthaltungs- und Pausenkarte.',
      },
      {
        what: 'Themen',
        detail:
          'Tippen, als Liste einfügen oder den CSV-Export deines Trackers hineinziehen: bis zu 200 je Raum.',
      },
      {
        what: 'Noch nicht da',
        detail:
          'Eine Jira-App und Webhooks zu Slack oder Teams. Die Roadmap sagt, was als Nächstes kommt.',
      },
      {
        what: 'Wer es bezahlt',
        detail: 'Sein Maintainer, mit Hilfe von Spenden.',
      },
    ],
    roadmap: {
      text: 'Die Roadmap',
      href: '/roadmap',
    },
  },
  questionsTitle: 'Was Teams vor dem Start fragen',
  questions: [
    {
      question: 'Ist die Runde auf dieser Seite ein echter Raum?',
      answer:
        'Es ist der echte Tisch, mit drei Bots, gespielt in deinem Browser. Nichts, was du wählst, verlässt diese Seite.',
    },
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
      question: 'Wie viele Personen passen in einen Raum?',
      answer:
        'Bis zu 30 Spieler und 20 Zuschauer. Wer das Meeting leitet, kann als Zuschauer dabei sein.',
    },
    {
      question: 'Kann ich einen Raum privat halten?',
      answer:
        'Ja. Sperre ihn mit einem Passwort. Der Einladungslink enthält das Passwort; wer nur die Nummer oder den Namen hat, muss es eingeben.',
    },
    {
      question: 'Was wird über mich gespeichert?',
      answer:
        'Besuche zählt Umami ohne Cookie. Keine Stimme, kein Name, kein Raum und kein Passwort erreicht je die Statistik, und der Verlauf kennt Plätze nach Nummer.',
    },
  ],
  demo: {
    room: 'Team Alpha',
    you: 'Du',
    topics: [
      'Tippfehler in der Willkommens-E-Mail beheben',
      'Sprintbericht als CSV exportieren',
      'Anmeldung mit einem Google-Konto',
    ],
  },
  band: {
    title: 'Hol dein Team an den Tisch.',
  },
}
