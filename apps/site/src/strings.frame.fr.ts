// The frame and the article pages in French, in the terms of docs/v9/glossary-i18n.md (vous). The header and footer words
// are the French landing page's (strings.landing.fr.ts).
import type { ArticleWords } from './strings.frame.ts'

export const article: ArticleWords = {
  titleSuffix: ' | Free Planning Poker',
  questionsHeading: 'Questions',
  updatedLabel: 'Mis à jour',
  byline: { author: 'Par {name}', readingTime: '{minutes} min de lecture' },
  onThisPage: 'Sur cette page',
  breadcrumbHome: 'Accueil',
  sectionNames: {
    guides: 'Guides',
    glossary: 'Glossaire',
    vs: 'Comparatifs',
    blog: 'Blog',
    docs: 'Documentation',
  },
  relatedTerms: 'Termes liés',
  inTheGuide: 'Dans le guide',
  moreGuides: 'Aller plus loin',
  pillarGuide: 'Planning Poker en ligne : le guide',
  article: {
    guideNav: 'Guide',
    startHere: 'Commencer ici',
    draft: 'Brouillon',
    guidesDescription:
      'Le guide du planning poker et ses pages détaillées : jeux de cartes, story points ou heures, sens d’un grand écart, grandes équipes à distance.',
    blogTitle: 'Blog',
    blogDescription:
      'Des articles sur la façon de jouer au planning poker en équipe et sur ce qui change dans Free Planning Poker.',
    blogHeading: 'Notes sur l’estimation en équipe',
    guidesHeading: 'Guides du planning poker',
    glossaryHeading: 'Glossaire du planning poker',
    vsHeading: 'Free Planning Poker comparé',
    action: 'Ouvrez une salle, envoyez le lien, votez.',
    readNext: 'À lire ensuite',
    breadcrumb: 'Fil d’Ariane',
    figures: {
      split: 'Un tour en désaccord : 3, 5, 8 et 13 révélés.',
      agreement: 'Consensus : les 24 joueurs ont tous joué le 8.',
      result: 'La carte de résultat d’un tour.',
      voting: 'Un tour en cours : quatre joueurs sur huit ont voté.',
    },
  },
  docs: {
    contributors:
      'Vous travaillez sur le code ? Les documents pour les contributeurs sont dans le dépôt (en anglais).',
    contributorsHref: 'https://github.com/jkrumm/free-planning-poker/blob/master/docs/README.md',
    neighboursLabel: 'Autres pages',
    previous: 'Précédent',
    next: 'Suivant',
    all: 'Toutes les pages',
  },
  search: {
    label: 'Rechercher',
    placeholder: 'Chercher dans la documentation, les guides et le blog',
    closeLabel: 'Fermer la recherche',
    allLabel: 'Tout',
    typeLabels: {
      docs: 'Documentation',
      guide: 'Guides',
      blog: 'Blog',
      glossary: 'Glossaire',
      vs: 'Comparatifs',
    },
    emptyLabel: 'Aucune page ne correspond.',
    resultsLabel: 'Résultats',
    loadingLabel: 'Recherche en cours',
    errorLabel: 'La recherche n’a pas pu être chargée.',
  },
  vs: {
    ourName: 'Free Planning Poker',
    here: 'Ici',
    toolSite: 'Le site de {tool}',
    href: '/vs',
    indexTitle: 'Comparatifs',
    indexDescription:
      'Les outils auxquels les équipes nous comparent : pour chacun, une limite citée de sa propre page, datée et liée, à côté de la nôtre.',
    checked: 'Vérifié le {day}',
    checkedNote:
      'Toutes les informations sur {tool} ci-dessous ont été lues le jour indiqué sur les pages de {tool}, et chaque ligne renvoie à la page. La colonne Free Planning Poker décrit la version 9.0.0.',
    caption: 'Ce que {tool} dit de lui-même et ce que Free Planning Poker fait sur le même point',
    topicHeading: 'Sujet',
    aheadHeading: 'Devant',
    aheadLabel: 'Devant :',
    even: 'À égalité',
    readOn: 'Lu le',
  },
  languages: 'Langues',
  glossaryIndex: {
    title: 'Glossaire',
    description:
      'Des définitions courtes des termes qu’une équipe cherche en estimant : story points, suite de Fibonacci, écart, consensus et d’autres.',
  },
  feed: {
    title: 'Blog de Free Planning Poker',
    description: 'Des articles du projet Free Planning Poker.',
  },
}
