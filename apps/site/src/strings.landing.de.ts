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
    'Kostenloses Planning Poker für agile Teams: Raum öffnen, Link teilen, gemeinsam Storypoints schätzen. Ohne Konto, ohne Begrenzung der Runden, Open Source.',
  languages: 'Sprache',
  hero: {
    eyebrow: 'Planning Poker, kostenlos und Open Source',
    title: 'Gemeinsam schätzen, in Sekunden am Tisch',
    description:
      'Raum öffnen, Link teilen, abstimmen. Ohne Konto, ohne Begrenzung der Runden, und niemand sieht eine Karte vor dem Aufdecken.',
    figure:
      'Ein Raum in Aktion: Sechs Personen stimmen ab, die Karten zeigen eine Streuung von 3 bis 13, und die zweite Runde einigt sich auf 5.',
  },
  start: {
    text: 'Planung starten',
    href: '/room/new',
  },
  join: {
    heading: 'Einem Raum beitreten',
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
  claims: {
    heading: 'Fünf Versprechen, die du prüfen kannst',
    description: 'Jedes davon hält, weil das Produkt so gebaut ist, nicht wegen einer Einstellung.',
    items: [
      {
        claim: 'Von dieser Seite zum Platz am Tisch in unter 10 Sekunden',
        fact: 'Ein Klick auf „Planung starten“, ein Namensfeld, kein Konto und kein Dialog dazwischen.',
      },
      {
        claim: 'Keine Begrenzung für Runden oder Räume, und keine Werbung',
        fact: 'Unbegrenzt Runden und Räume und 30 Spieler je Raum, wo kostenlose Tarife anderswo bei 7 bis 10 enden. Nichts kostet Geld.',
      },
      {
        claim: 'Niemand sieht eine Stimme vor dem Aufdecken',
        fact: 'Auch nicht im Netzwerk-Tab des Browsers: Der Server hält jede Karte bis zum Aufdecken zurück.',
      },
      {
        claim: 'Kein Konto, kein Cookie, kein Banner und in keiner Aufzeichnung ein Name',
        fact: 'Besuche zählt Umami ohne Cookie. Der Verlauf kennt Plätze nach Nummer, nie nach Namen.',
      },
      {
        claim: 'Ein Neuladen kostet dich nie deinen Platz oder deine Stimme',
        fact: 'Auch ein schlafendes Handy oder eine neue Serverversion nicht: Dein Platz wartet auf dich.',
      },
    ],
  },
  features: {
    heading: 'Das Original in Betrieb',
    description:
      'Jede Kachel ist der Tisch des Produkts in einem simulierten Raum, nichts ist aufgezeichnet: kein Video, kein Screenshot.',
    reveal: {
      title: 'Das Aufdecken zeigt die Streuung',
      text: 'Die Karten drehen sich in einer Welle, und das Ergebnis listet jede Karte mit der Person, die sie gespielt hat. So liest du zuerst die Streuung.',
    },
    decks: {
      title: 'Ein Kartensatz für jedes Team',
      text: 'Fibonacci, modifizierte Fibonacci, T-Shirt-Größen und Zweierpotenzen. T-Shirt-Größen werden auf Fibonacci-Zahlen abgebildet, so bleibt jedes Ergebnis vergleichbar.',
      switch: 'Kartensatz',
      names: {
        fibonacci: 'Fibonacci',
        'modified-fibonacci': 'Modifiziert',
        't-shirt': 'T-Shirt',
        'powers-of-two': '2er-Potenzen',
      },
    },
    grow: {
      title: 'Von 3 bis 30 Plätzen',
      text: 'Der Tisch wechselt zu kleineren Plätzen, wenn sich der Raum füllt, und ein abwesender Platz hält das Aufdecken nie auf.',
    },
    insights: {
      title: 'Auswertung aus jeder Runde',
      text: 'Ein Beispielraum mit zwölf Themen: wie oft er sich einig war und auf welche Karten er sich festgelegt hat, berechnet aus seinen Runden.',
      agreed: '{agreed} von {rounds}',
      summary: '{label}: {value}',
      topics: '{count, plural, one {# Thema} other {# Themen}}',
    },
    invite: {
      title: 'Ein gesperrter Raum, ein Link',
      text: 'Sperre einen Raum mit einem Passwort. Der Einladungslink enthält es, wer den Link hat, kommt direkt hinein.',
    },
  },
  round: {
    heading: 'So läuft eine Runde',
    description: 'Vier Schritte von dieser Seite bis zum festgelegten Schätzwert.',
    step: '{no}. {title}',
    steps: [
      {
        title: 'Raum starten',
        text: '„Planung starten“ setzt dich sofort an den Tisch und kopiert den Einladungslink.',
      },
      {
        title: 'Link teilen',
        text: 'Dein Team öffnet ihn und tippt einen Namen. Kein Konto, keine App.',
      },
      {
        title: 'Abstimmen',
        text: 'Alle wählen eine Karte. Niemand sieht eine andere Karte vor dem Aufdecken.',
      },
      {
        title: 'Aufdecken und entscheiden',
        text: 'Bei Einigkeit ist das Thema von selbst entschieden. Bei Streuung steht dabei, wer am niedrigsten und am höchsten gestimmt hat, und ein Klick legt den Wert fest oder startet eine neue Abstimmung.',
      },
    ],
  },
  open: {
    heading: 'Open Source, und du kannst es selbst betreiben',
    text: 'Free Planning Poker ist Open Source unter der AGPLv3. Raum, API und Datenbank laufen aus einer Compose-Datei auf deinem eigenen Server.',
    repository: {
      text: 'Quellcode auf GitHub',
      href: 'https://github.com/jkrumm/free-planning-poker',
    },
    selfHosting: {
      text: 'Selbst hosten mit einer Compose-Datei',
      href: '/self-hosting',
    },
    licence: {
      text: 'Die Lizenz',
      href: '/imprint#license',
    },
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
      question: 'Wie viele Personen passen in einen Raum?',
      answer:
        'Bis zu 30 Spieler und 20 Zuschauer. Wer das Meeting leitet, kann als Zuschauer dabei sein.',
    },
    {
      question: 'Kann jemand meine Stimme vor dem Aufdecken sehen?',
      answer:
        'Nein. Der Server hält jede Karte bis zum Aufdecken verborgen, nicht einmal der Netzwerk-Tab eines Browsers zeigt die Stimme einer anderen Person.',
    },
    {
      question: 'Kann ich einen Raum privat halten?',
      answer:
        'Ja. Sperre ihn mit einem Passwort. Der Einladungslink enthält das Passwort; wer nur die Nummer oder den Namen hat, muss es eingeben.',
    },
    {
      question: 'Können wir es auf unserem eigenen Server betreiben?',
      answer:
        'Ja. Eine Compose-Datei startet Raum, API und PostgreSQL. Die Seite zum Selbsthosten listet die Befehle.',
    },
    {
      question: 'Was wird über mich gespeichert?',
      answer:
        'Besuche zählt Umami ohne Cookie. Keine Stimme, kein Name, kein Raum und kein Passwort erreicht je die Statistik, und der Verlauf kennt Plätze nach Nummer.',
    },
  ],
  demo: {
    room: 'Team Alpha',
    topic: 'Checkout: Mit gespeicherter Karte zahlen',
    queue: ['Sprintbericht als CSV exportieren', 'Dunkelmodus für die Einstellungen'],
    topics: {
      reveal: 'Suche nach Kundennummer',
      grow: 'Quartalsplanung: Payment-Team',
      decks: 'Onboarding-E-Mails für neue Teams',
      invite: 'Versionshinweise in der App',
    },
    slug: 'team-alpha',
    password: 'orbit-42',
  },
  band: {
    title: 'Deine nächste Schätzung beginnt hier',
    text: 'Ein Klick, ein Link zum Teilen, kein Konto.',
  },
}
