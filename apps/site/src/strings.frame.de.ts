// The frame and the article pages in German, in the terms of docs/v9/glossary-i18n.md. The header and footer words are
// the German landing page's (strings.landing.de.ts).
import type { ArticleWords } from './strings.frame.ts'

export const article: ArticleWords = {
  titleSuffix: ' | Free Planning Poker',
  questionsHeading: 'Fragen',
  updatedLabel: 'Aktualisiert',
  byline: { author: 'Von {name}', readingTime: '{minutes} Min. Lesezeit' },
  onThisPage: 'Auf dieser Seite',
  breadcrumbHome: 'Startseite',
  sectionNames: {
    guides: 'Leitfäden',
    glossary: 'Glossar',
    vs: 'Vergleiche',
    blog: 'Blog',
    docs: 'Doku',
  },
  relatedTerms: 'Verwandte Begriffe',
  inTheGuide: 'Im Leitfaden',
  moreGuides: 'Mehr zum Thema',
  pillarGuide: 'Planning Poker erklärt: der Leitfaden',
  article: {
    guideNav: 'Leitfaden',
    startHere: 'Hier beginnen',
    draft: 'Entwurf',
    guidesDescription:
      'Der Leitfaden zu Planning Poker und die vertiefenden Seiten: welchen Kartensatz du nimmst, Story Points oder Stunden, was eine große Streuung bedeutet, verteilte und große Teams.',
    blogTitle: 'Blog',
    blogDescription:
      'Artikel darüber, wie man Planning Poker im Team spielt, und darüber, was sich in Free Planning Poker ändert.',
    blogHeading: 'Notizen zum Schätzen im Team',
    guidesHeading: 'Leitfäden zu Planning Poker',
    glossaryHeading: 'Glossar zu Planning Poker',
    vsHeading: 'Free Planning Poker im Vergleich',
    action: 'Raum öffnen, Link verschicken, abstimmen.',
    readNext: 'Als Nächstes lesen',
    breadcrumb: 'Navigationspfad',
    figures: {
      split: 'Eine uneinige Runde: 3, 5, 8 und 13 aufgedeckt.',
      agreement: 'Einigkeit: Alle 24 Spieler haben die 8 gespielt.',
      result: 'Die Ergebniskarte einer Runde.',
      voting: 'Eine laufende Runde: Vier von acht Spielern haben abgestimmt.',
    },
  },
  docs: {
    contributors:
      'Du arbeitest am Code? Die Dokumente für Mitwirkende liegen im Repository (auf Englisch).',
    contributorsHref: 'https://github.com/jkrumm/free-planning-poker/blob/master/docs/README.md',
    neighboursLabel: 'Weitere Seiten',
    previous: 'Zurück',
    next: 'Weiter',
    all: 'Alle Seiten',
  },
  search: {
    label: 'Suchen',
    placeholder: 'Doku, Leitfäden und Beiträge durchsuchen',
    closeLabel: 'Suche schließen',
    allLabel: 'Alle',
    typeLabels: {
      docs: 'Doku',
      guide: 'Leitfäden',
      blog: 'Blog',
      glossary: 'Glossar',
      vs: 'Vergleiche',
    },
    emptyLabel: 'Keine Seite passt.',
    resultsLabel: 'Ergebnisse',
    loadingLabel: 'Suche läuft',
    errorLabel: 'Die Suche konnte nicht geladen werden.',
  },
  vs: {
    ourName: 'Free Planning Poker',
    here: 'Hier',
    toolSite: 'Die eigene Website von {tool}',
    href: '/vs',
    indexTitle: 'Vergleiche',
    indexDescription:
      'Die Tools, mit denen Teams uns vergleichen: je eine Grenze, wie die eigene Seite sie nennt, mit Lesedatum und Link, daneben unsere.',
    checked: 'Geprüft am {day}',
    checkedNote:
      'Alle folgenden Angaben zu {tool} wurden am genannten Tag auf der eigenen Seite von {tool} gelesen, und jede Zeile verlinkt diese Seite. Die Spalte zu Free Planning Poker beschreibt das Release 9.0.0.',
    caption: 'Was {tool} über sich selbst sagt und was Free Planning Poker im selben Punkt macht',
    topicHeading: 'Thema',
    aheadHeading: 'Vorn',
    aheadLabel: 'Vorn:',
    even: 'Gleichauf',
    readOn: 'Gelesen am',
  },
  languages: 'Sprachen',
  glossaryIndex: {
    title: 'Glossar',
    description:
      'Kurze Definitionen der Begriffe, die ein Team beim Schätzen nachschlägt: Story Points, Fibonacci-Folge, Streuung, Einigkeit und mehr.',
  },
  feed: {
    title: 'Free Planning Poker Blog',
    description: 'Artikel aus dem Projekt Free Planning Poker.',
  },
}
