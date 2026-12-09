// The landing page in French: every word of src/components/landing/page.astro and of its header and footer, in the
// terms of docs/v9/glossary-i18n.md. A draft until a speaker has read it (data/landing-languages.ts). The facts are
// the English page's (strings.landing.en.ts); change them together.
import type { ChromeStrings } from './strings.en.ts'
import type { LandingWords } from './strings.landing.en.ts'

export const chromeFr: ChromeStrings = {
  homeTitle: 'Free Planning Poker | Des estimations rapides et simples',
  navLabel: 'Navigation principale',
  footerLabel: 'Pied de page',
  draftLine: 'Brouillon : cette page n’est pas encore publiée.',
  menuLabel: 'Menu',
  theme: {
    group: 'Jeu de couleurs',
    options: {
      light: 'Clair',
      dark: 'Sombre',
      auto: 'Système',
    },
  },
  start: {
    text: 'Commencer à estimer',
    href: '/room/new',
  },
  pages: {
    guide: {
      text: 'Guide',
      href: '/guide',
    },
    docs: {
      text: 'Documentation',
      href: '/docs',
    },
    statistics: {
      text: 'Statistiques',
      href: '/analytics',
    },
    roadmap: {
      text: 'Feuille de route',
      href: '/roadmap',
    },
    selfHosting: {
      text: 'Auto-hébergement',
      href: '/self-hosting',
    },
    contact: {
      text: 'Contact',
      href: '/contact',
    },
    privacy: {
      text: 'Confidentialité',
      href: '/privacy',
    },
    imprint: {
      text: 'Mentions légales',
      href: '/imprint',
    },
  },
  repository: {
    text: 'GitHub',
    href: 'https://github.com/jkrumm/free-planning-poker',
  },
  donation: {
    text: 'Faire un don',
  },
  footerColumns: {
    product: 'Produit',
    project: 'Projet',
    legal: 'Informations légales',
  },
  blog: {
    text: 'Blog',
    href: '/blog',
  },
  releases: {
    text: 'Versions',
    href: 'https://github.com/jkrumm/free-planning-poker/releases',
  },
  license: {
    text: 'AGPLv3',
    href: '/imprint#license',
  },
  credit: 'Créé par Johannes Krumm',
  backToTop: 'Retour en haut',
  vs: {
    indexTitle: 'Comparatifs',
    href: '/vs',
  },
}

export const landingFr: LandingWords = {
  description:
    'Planning poker gratuit pour les équipes agiles : ouvrez une table, partagez le lien, votez en secret et révélez ensemble. Sans compte, sans limite de tours, open source.',
  hero: {
    eyebrow: 'Planning poker gratuit et open source',
    title: 'L’estimation sur laquelle toute votre équipe s’accorde',
    description:
      'Pour les équipes à distance et hybrides, directement dans le navigateur. Jouez un tour ci-dessous pour voir comment ça se passe.',
    noSignup: 'Sans inscription.',
  },
  play: {
    label: 'Une table de démonstration à jouer',
    turn: 'À vous : choisissez votre carte.',
    voted: 'Tout le monde a voté. Retournez les cartes avec « {reveal} ».',
    spread: 'Très écartés. Discutez-en, puis revotez.',
    second: 'Deuxième tour, après la discussion. Choisissez à nouveau votre carte.',
    agreed: 'Deux tours, une estimation.',
    apart: 'Toujours en désaccord. À une vraie table, vous en reparleriez.',
    replay: 'Rejouer',
  },
  languages: 'Langue',
  start: {
    text: 'Ouvrir une table',
    href: '/room/new',
  },
  join: {
    door: 'Rejoindre une table',
    label: 'Lien, numéro ou nom',
    hint: 'Collez un lien d’invitation, ou saisissez le numéro à six chiffres de la salle ou son nom.',
    submit: 'Rejoindre la salle',
    invalid: 'Ce n’est ni un lien, ni un numéro, ni un nom de salle. Vérifiez-le et réessayez.',
  },
  back: {
    heading: 'Retour à',
    all: 'Vos salles sur cet appareil',
    href: '/room',
  },
  walk: {
    heading: 'Un tour, du début à la fin',
    steps: [
      {
        title: 'Inviter',
        text: 'Ouvrez une table : vous êtes assis et le lien d’invitation est déjà copié. Collez-le dans le chat de votre équipe.',
      },
      {
        title: 'Voter',
        text: 'Chacun choisit une carte en secret. La table montre qui a voté, jamais quoi, jusqu’à la dernière carte.',
      },
      {
        title: 'Révéler',
        text: 'Les cartes se retournent ensemble et la table affiche leur moyenne. Quand toutes les cartes concordent, le sujet est décidé.',
      },
    ],
    more: {
      text: 'Chaque étape d’un tour dans la documentation',
      href: '/docs/rounds',
    },
  },
  hidden: {
    heading: 'Pourquoi les cartes restent face cachée',
    text: 'Le premier nombre dit à voix haute entraîne toutes les estimations qui suivent. Les cartes cachées gardent chaque estimation la vôtre, et la révélation montre ce que l’équipe pense vraiment.',
    loud: {
      label: 'Dit à voix haute',
      note: 'Tout le monde suit le premier nombre.',
    },
    down: {
      label: 'Joué face cachée',
      note: 'Deux personnes ont vu ce qui avait échappé aux autres.',
    },
    server:
      'Caché veut dire caché : le serveur retient chaque carte jusqu’à la révélation, pas même l’onglet réseau d’un navigateur ne montre un vote en avance.',
  },
  trust: {
    heading: 'Des faits que vous pouvez vérifier',
    items: [
      {
        label: 'Licence',
        fact: 'AGPLv3',
        text: 'Open source, chaque ligne : la salle, l’API et cette page.',
        link: {
          text: 'Code source sur GitHub',
          href: 'https://github.com/jkrumm/free-planning-poker',
        },
      },
      {
        label: 'Vos données',
        fact: 'Sans cookie',
        text: 'Umami compte les visites sans en déposer. L’historique connaît les places par numéro, jamais par nom.',
        link: {
          text: 'Ce qui est enregistré',
          href: '/privacy',
        },
      },
      {
        label: 'Langues',
        fact: 'Six langues',
        text: 'La salle parle anglais, allemand, espagnol, français, chinois et portugais du Brésil.',
        link: {
          text: 'Les langues de la salle',
          href: '/docs/languages',
        },
      },
      {
        label: 'Hébergement',
        fact: 'Un fichier compose',
        text: 'Faites tourner la salle, l’API et PostgreSQL sur votre propre serveur.',
        link: {
          text: 'Auto-hébergement',
          href: '/self-hosting',
        },
      },
    ],
  },
  depth: {
    heading: 'Fait pour la vraie planification de sprint',
    description: 'Ce dont une équipe a besoin après le premier tour.',
    items: [
      {
        title: 'Tous les jeux de cartes courants',
        text: 'Fibonacci, Fibonacci modifiée, tailles de t-shirt et puissances de deux. Les tailles correspondent à des nombres, donc chaque résultat se compare.',
      },
      {
        title: 'Des places pour toute l’équipe',
        text: 'Les places rétrécissent à mesure que la table se remplit, les spectateurs regardent sans voter, et une absence ne retarde jamais la révélation.',
      },
      {
        title: 'Une file de sujets',
        text: 'Alignez les sujets du sprint, et un clic fait passer la table au sujet suivant.',
      },
      {
        title: 'À l’aise sur un téléphone',
        text: 'La table se dresse en hauteur, votre main en bas, à portée de pouce.',
      },
      {
        title: 'Statistiques de vos tours',
        text: 'À quelle fréquence la salle s’est accordée, quelles cartes ont gagné et à quel point les cartes étaient éloignées.',
      },
      {
        title: 'Une place qui vous attend',
        text: 'Un rechargement, un téléphone en veille ou une nouvelle version du serveur ne vous coûtent jamais votre place ni votre vote.',
      },
    ],
  },
  free: {
    heading: 'Gratuit, et où ça s’arrête',
    description: 'Chaque équipe a la même table. Voici ses limites, toutes.',
    rows: [
      {
        what: 'Prix',
        limit: 'Rien. Il n’y a pas d’offre payante.',
      },
      {
        what: 'Tours et salles',
        limit: 'Sans limite',
      },
      {
        what: 'Joueurs',
        limit: '{players} par salle, plus {spectators} spectateurs',
      },
      {
        what: 'Sujets dans la file',
        limit: 'Jusqu’à {topics} à la fois',
      },
      {
        what: 'Intégration à un outil de suivi',
        limit: 'Aucune. Collez une liste ou un export CSV dans la file.',
      },
    ],
  },
  questionsTitle: 'Les questions des équipes avant de commencer',
  questions: [
    {
      question: 'Free Planning Poker est-il vraiment gratuit ?',
      answer:
        'Oui. Toutes les fonctions sont gratuites, sans limite de tours ni de salles et sans publicité. Il n’y a pas d’offre payante, et le code est open source.',
    },
    {
      question: 'Faut-il un compte ?',
      answer:
        'Non. Ouvrez une salle et partagez le lien ; chacun saisit un nom. Rien d’autre n’est demandé.',
    },
    {
      question: 'Puis-je garder une salle privée ?',
      answer:
        'Oui. Verrouillez-la avec un mot de passe. Le lien d’invitation le contient ; qui n’a que le numéro ou le nom doit le saisir.',
    },
    {
      question: 'Qu’enregistre-t-il à mon sujet ?',
      answer:
        'Les visites sont comptées par Umami sans cookie. Aucun vote, nom, salle ni mot de passe n’atteint jamais les statistiques, et l’historique connaît les places par numéro.',
    },
  ],
  demo: {
    room: 'Équipe Alpha',
    topic: 'Recherche par numéro de client',
    queue: ['Exporter le rapport de sprint en CSV', 'Mode sombre pour la page des réglages'],
    you: 'Vous',
    slug: 'team-alpha',
  },
  band: {
    title: 'Votre prochaine estimation commence à cette table',
    figure: 'La table du haut de la page, après le deuxième tour.',
  },
}
