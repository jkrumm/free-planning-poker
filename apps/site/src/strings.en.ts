// Every string of the navigation and the footer, in one place (invariant 18). The page bodies are content.
import type { Words } from './strings.words.ts'

// The names of the collections, shared by llms.txt and the breadcrumbs.
const sectionNames = {
  guides: 'Guides',
  glossary: 'Glossary',
  vs: 'Comparisons',
  blog: 'Blog',
  docs: 'Docs',
} as const

export const strings = {
  siteName: 'Free-Planning-Poker.com',
  homeTitle: 'Free Planning Poker Online | Scrum Poker, No Sign-Up',
  titleSuffix: ' | Free Planning Poker',
  navLabel: 'Main',
  footerLabel: 'Footer',
  draftLine: 'Draft: this page is not published yet.',
  questionsHeading: 'Questions',
  updatedLabel: 'Updated',
  byline: { author: 'By {name}', readingTime: '{minutes} min read' },
  onThisPage: 'On this page',
  breadcrumbHome: 'Home',
  sectionNames,
  relatedTerms: 'Related terms',
  inTheGuide: 'In the guide',
  moreGuides: 'Go deeper',
  pillarGuide: 'Planning poker explained: the guide',
  // The article pages: the section navigation beside the text, the cards at its end and on the index pages.
  article: {
    guideNav: 'Guide',
    startHere: 'Start here',
    draft: 'Draft',
    guidesDescription:
      'The planning poker guide and the pages that go deeper: which deck to use, story points or hours, what a wide spread means, remote and large teams.',
    blogTitle: 'Blog',
    blogDescription:
      'Articles on running planning poker with a team, and on what changes in Free Planning Poker.',
    // The h1 of each index names its subject; the page title and the navigation keep the section's short name.
    blogHeading: 'Notes on estimating as a team',
    guidesHeading: 'Planning poker guides',
    glossaryHeading: 'Planning poker glossary',
    vsHeading: 'Free Planning Poker compared',
    // What an article offers to lead into the room (components/article-action.astro): the button is `start`.
    action: 'Open a room, send the link, vote.',
    readNext: 'Read next',
    breadcrumb: 'Breadcrumb',
    // The pictures of the real room that open the articles (lib/figures.ts names the files).
    figures: {
      split: 'A split round: 3, 5, 8 and 13 revealed.',
      agreement: 'Consensus: all 24 players played 8.',
      result: 'The Result card of a round.',
      voting: 'A round in progress: four of eight players have voted.',
    },
  },
  menuLabel: 'Menu',
  theme: {
    group: 'Color scheme',
    options: { light: 'Light', dark: 'Dark', auto: 'System' },
  },
  code: { copy: 'Copy code', copied: 'Copied' },
  start: { text: 'Start planning', href: '/room/new' },
  // The pages the header and the footer link; the blog, the docs and the comparisons only while this build shows one (src/lib/chrome.ts).
  pages: {
    guide: { text: 'Guide', href: '/guide' },
    docs: { text: 'Docs', href: '/docs' },
    analytics: { text: 'Analytics', href: '/analytics' },
    roadmap: { text: 'Roadmap', href: '/roadmap' },
    selfHosting: { text: 'Self-hosting', href: '/self-hosting' },
    contact: { text: 'Contact', href: '/contact' },
    about: { text: 'About', href: '/about' },
    built: { text: 'How it is built', href: '/how-it-is-built' },
    privacy: { text: 'Privacy', href: '/privacy' },
    imprint: { text: 'Imprint', href: '/imprint' },
  },
  repository: { text: 'GitHub', href: 'https://github.com/jkrumm/free-planning-poker' },
  donation: { text: 'Donate' },
  footerColumns: { product: 'Product', project: 'Project', legal: 'Legal' },
  blog: { text: 'Blog', href: '/blog' },
  releases: { text: 'Releases', href: 'https://github.com/jkrumm/free-planning-poker/releases' },
  license: { text: 'AGPLv3', href: '/imprint#license' },
  credit: 'Created by Johannes Krumm',
  // The footer's stack line: {basalt} and {rollhook} take the names of `stack`, each a link; the words around them are translated.
  builtWith: 'Built with {basalt} and {rollhook}',
  stack: {
    basalt: { text: 'Basalt UI', href: 'https://basalt-ui.com' },
    rollhook: { text: 'RollHook', href: 'https://rollhook.com' },
  },
  llms: {
    startHeading: 'Start here',
    sections: sectionNames,
  },
  // The answer of /docs/languages to whether the documentation is translated (lib/docs-languages.ts).
  docsLanguages: {
    englishOnly: 'No. The documentation is in English.',
    translated: 'Yes. The documentation is also in {languages}.',
    and: 'and',
    names: {
      de: 'German',
      es: 'Spanish',
      fr: 'French',
      zh: 'Simplified Chinese',
      'pt-br': 'Brazilian Portuguese',
    },
  },
  docs: {
    contributors: 'Working on the code? The contributor documents are in the repository.',
    contributorsHref: 'https://github.com/jkrumm/free-planning-poker/blob/master/docs/README.md',
    neighboursLabel: 'More pages',
    previous: 'Previous',
    next: 'Next',
    all: 'All pages',
  },
  // The header's search palette (basalt-ui's SiteSearch): its props. The types are the index's (astro.config.ts).
  search: {
    label: 'Search',
    placeholder: 'Search docs, guides and posts',
    closeLabel: 'Close search',
    allLabel: 'All',
    // In the order of the filter buttons.
    typeLabels: {
      docs: sectionNames.docs,
      guide: sectionNames.guides,
      blog: sectionNames.blog,
      glossary: sectionNames.glossary,
      vs: sectionNames.vs,
    },
    emptyLabel: 'No page matches.',
    resultsLabel: 'Results',
    loadingLabel: 'Searching',
    errorLabel: 'The search could not be loaded.',
  },
  vs: {
    ourName: 'Free Planning Poker',
    here: 'Here',
    toolSite: "{tool}'s own site",
    href: '/vs',
    indexTitle: 'Comparisons',
    indexDescription:
      'The tools teams weigh against this one: for each, one limit as its own page states it, with the day it was read and a link, next to ours.',
    checked: 'Checked on {day}',
    checkedNote:
      "Every fact about {tool} below was read on the day given, from {tool}'s own page, and each row links that page. The column for Free Planning Poker describes release 9.0.0.",
    caption: 'What {tool} says about itself, and what Free Planning Poker does on the same point',
    topicHeading: 'Topic',
    aheadHeading: 'Ahead',
    aheadLabel: 'Ahead:',
    even: 'Even',
    readOn: 'Read on',
  },
  backToTop: 'Back to Top',
} as const

/** What the layout, the header and the footer read: a translated landing page brings its own (strings.landing.<locale>.ts). */
export type ChromeStrings = Words<
  Pick<
    typeof strings,
    | 'homeTitle'
    | 'navLabel'
    | 'footerLabel'
    | 'draftLine'
    | 'menuLabel'
    | 'theme'
    | 'start'
    | 'pages'
    | 'repository'
    | 'donation'
    | 'footerColumns'
    | 'blog'
    | 'releases'
    | 'license'
    | 'credit'
    | 'builtWith'
    | 'backToTop'
  > & { vs: Pick<(typeof strings)['vs'], 'indexTitle' | 'href'> }
>
