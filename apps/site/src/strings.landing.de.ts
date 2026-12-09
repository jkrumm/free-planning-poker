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
    'Kostenloses Planning Poker für agile Teams: Tisch eröffnen, Link teilen, geheim abstimmen und gemeinsam aufdecken. Ohne Konto, ohne Begrenzung der Runden, Open Source.',
  hero: {
    eyebrow: 'Planning Poker, kostenlos und Open Source',
    title: 'Die Schätzung, auf die sich dein ganzes Team einigt',
    description:
      'Für Remote- und Hybrid-Teams, direkt im Browser. Spiel unten eine Runde und sieh, wie es läuft.',
    noSignup: 'Keine Anmeldung nötig.',
  },
  play: {
    label: 'Ein Demotisch zum Ausprobieren',
    turn: 'Du bist dran: Wähl deine Karte.',
    voted: 'Alle haben abgestimmt. Dreh die Karten mit „{reveal}“ um.',
    spread: 'Weit auseinander. Besprecht es, dann stimmt ihr noch einmal ab.',
    second: 'Runde zwei, nach dem Gespräch. Wähl deine Karte noch einmal.',
    agreed: 'Zwei Runden, eine Schätzung.',
    apart: 'Immer noch uneinig. An einem echten Tisch würdet ihr noch einmal sprechen.',
    replay: 'Noch einmal spielen',
  },
  languages: 'Sprache',
  start: {
    text: 'Tisch eröffnen',
    href: '/room/new',
  },
  join: {
    door: 'Einem Tisch beitreten',
    label: 'Link, Nummer oder Name',
    hint: 'Füge einen Einladungslink ein oder tippe die sechsstellige Raumnummer oder den Raumnamen.',
    submit: 'Beitreten',
    invalid:
      'Das ist weder Raumlink noch Nummer noch Name. Prüfe die Eingabe und versuche es erneut.',
  },
  back: {
    heading: 'Zurück zu',
    all: 'Deine Räume auf diesem Gerät',
    href: '/room',
  },
  walk: {
    heading: 'Eine Runde, vom Anfang bis zum Ende',
    steps: [
      {
        title: 'Einladen',
        text: 'Eröffne einen Tisch, und du sitzt schon, der Einladungslink ist bereits kopiert. Füge ihn in den Chat deines Teams ein.',
      },
      {
        title: 'Abstimmen',
        text: 'Alle wählen geheim eine Karte. Der Tisch zeigt, wer abgestimmt hat, nie was, bis die letzte Karte liegt.',
      },
      {
        title: 'Aufdecken',
        text: 'Die Karten drehen sich gemeinsam um, und der Tisch zeigt ihren Durchschnitt. Sind alle Karten gleich, ist das Thema entschieden.',
      },
    ],
    more: {
      text: 'Jeder Schritt einer Runde in der Doku',
      href: '/docs/rounds',
    },
  },
  hidden: {
    heading: 'Warum die Karten verdeckt bleiben',
    text: 'Die erste laut gesagte Zahl zieht jede Schätzung danach mit. Verdeckte Karten lassen jede Schätzung deine eigene sein, damit das Aufdecken zeigt, was das Team wirklich denkt.',
    loud: {
      label: 'Laut gesagt',
      note: 'Alle folgen der ersten Zahl.',
    },
    down: {
      label: 'Verdeckt gespielt',
      note: 'Zwei Personen haben etwas gesehen, das den anderen entgangen ist.',
    },
    server:
      'Verdeckt heißt verdeckt: Der Server hält jede Karte bis zum Aufdecken zurück, nicht einmal der Netzwerk-Tab eines Browsers zeigt eine Stimme vorher.',
  },
  trust: {
    heading: 'Fakten, die du prüfen kannst',
    items: [
      {
        label: 'Lizenz',
        fact: 'AGPLv3',
        text: 'Open Source, jede Zeile: der Raum, die API und diese Seite.',
        link: {
          text: 'Quellcode auf GitHub',
          href: 'https://github.com/jkrumm/free-planning-poker',
        },
      },
      {
        label: 'Deine Daten',
        fact: 'Keine Cookies',
        text: 'Umami zählt Besuche ohne Cookie. Der Verlauf kennt Plätze nach Nummer, nie nach Namen.',
        link: {
          text: 'Was gespeichert wird',
          href: '/privacy',
        },
      },
      {
        label: 'Sprachen',
        fact: 'Sechs Sprachen',
        text: 'Der Raum spricht Englisch, Deutsch, Spanisch, Französisch, Chinesisch und brasilianisches Portugiesisch.',
        link: {
          text: 'Sprachen im Raum',
          href: '/docs/languages',
        },
      },
      {
        label: 'Hosting',
        fact: 'Eine Compose-Datei',
        text: 'Betreibe Raum, API und PostgreSQL auf deinem eigenen Server.',
        link: {
          text: 'Selbst hosten',
          href: '/self-hosting',
        },
      },
    ],
  },
  depth: {
    heading: 'Gemacht für echte Sprintplanung',
    description: 'Was ein Team nach der ersten Runde braucht.',
    items: [
      {
        title: 'Jeder gängige Kartensatz',
        text: 'Fibonacci, modifizierte Fibonacci, T-Shirt-Größen und Zweierpotenzen. T-Shirt-Größen werden auf Zahlen abgebildet, so bleibt jedes Ergebnis vergleichbar.',
      },
      {
        title: 'Plätze für das ganze Team',
        text: 'Die Plätze werden kleiner, wenn sich der Tisch füllt, Zuschauer sehen zu, ohne abzustimmen, und wer abwesend ist, hält das Aufdecken nie auf.',
      },
      {
        title: 'Eine Warteschlange von Themen',
        text: 'Reih die Themen des Sprints auf, und ein Klick bringt den Tisch zum nächsten Thema.',
      },
      {
        title: 'Zuhause auf dem Handy',
        text: 'Der Tisch steht hochkant, deine Hand liegt unten, in Reichweite des Daumens.',
      },
      {
        title: 'Auswertung deiner Runden',
        text: 'Wie oft sich der Raum einig war, welche Karten gewonnen haben und wie weit die Karten auseinanderlagen.',
      },
      {
        title: 'Ein Platz, der wartet',
        text: 'Neu laden, ein schlafendes Handy oder eine neue Serverversion kosten dich nie deinen Platz oder deine Stimme.',
      },
    ],
  },
  free: {
    heading: 'Kostenlos, und wo die Grenzen liegen',
    description: 'Jedes Team bekommt denselben Tisch. Das sind seine Grenzen, alle.',
    rows: [
      {
        what: 'Preis',
        limit: 'Nichts. Es gibt keinen Bezahltarif.',
      },
      {
        what: 'Runden und Räume',
        limit: 'Keine Begrenzung',
      },
      {
        what: 'Spieler',
        limit: '{players} je Raum, dazu {spectators} Zuschauer',
      },
      {
        what: 'Themen in der Warteschlange',
        limit: 'Bis zu {topics} gleichzeitig',
      },
      {
        what: 'Tracker-Anbindung',
        limit: 'Keine. Füge eine Liste oder einen CSV-Export in die Warteschlange ein.',
      },
    ],
  },
  questionsTitle: 'Was Teams vor dem Start fragen',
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
    {
      question: 'Was wird über mich gespeichert?',
      answer:
        'Besuche zählt Umami ohne Cookie. Keine Stimme, kein Name, kein Raum und kein Passwort erreicht je die Statistik, und der Verlauf kennt Plätze nach Nummer.',
    },
  ],
  demo: {
    room: 'Team Alpha',
    topic: 'Suche nach Kundennummer',
    queue: ['Sprintbericht als CSV exportieren', 'Dunkelmodus für die Einstellungen'],
    you: 'Du',
    slug: 'team-alpha',
  },
  band: {
    title: 'Deine nächste Schätzung beginnt an diesem Tisch',
    figure: 'Der Tisch vom Anfang der Seite, nach der zweiten Runde.',
  },
}
