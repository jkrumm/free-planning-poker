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
    about: {
      text: 'À propos',
      href: '/about',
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
    'Planning poker gratuit pour les équipes agiles. Jouez un tour ici même, puis ouvrez une salle pour votre équipe : sans compte, sans limite de tours, open source.',
  hero: {
    title: 'Jouez un tour de planning poker',
    description:
      'Trois coéquipiers sont déjà installés. Choisissez votre carte : personne ne la voit avant que les quatre cartes soient révélées ensemble.',
  },
  game: {
    topicOf: 'Sujet {no} sur {count}',
    agreed: 'C’est tout le jeu.',
    agreedNext: 'Dans une vraie salle, ce consensus décide du sujet.',
    near: 'Presque d’accord.',
    nearNext: 'Dans une vraie salle, un clic tranche.',
    split: 'Pas encore d’accord.',
    splitNext:
      'Dans une vraie salle, la carte la plus basse et la plus haute s’expliquent d’abord, puis tout le monde revote.',
    talkNext: 'Dans une vraie salle, on en discute et on revote.',
    noEstimate: 'Pas d’estimation à ce tour.',
    start: {
      text: 'Lancer une vraie table',
      href: chromeFr.start.href,
    },
    skip: 'Passer le tour : lancer une vraie table',
    note: 'Gratuit, open source, sans inscription.',
    free: 'Toujours sans inscription.',
    next: 'Sujet suivant',
    again: 'Rejouer',
    sound: 'Son',
  },
  languages: 'Langue',
  start: chromeFr.start,
  join: {
    heading: 'Vous avez un lien ? Rejoignez une salle',
    label: 'Salle',
    hint: 'Collez un lien d’invitation, ou saisissez le numéro à six chiffres de la salle ou son nom.',
    submit: 'Rejoindre la salle',
    invalid: 'Ce n’est ni un lien, ni un numéro, ni un nom de salle. Vérifiez-le et réessayez.',
  },
  back: {
    heading: 'Revenir à …',
    all: 'Les salles que vous avez ouvertes sur cet appareil',
    href: '/room',
  },
  round: {
    heading: 'La même table, avec votre équipe',
    description: 'Trois étapes de cette page à une estimation décidée.',
    steps: [
      {
        title: 'Lancer une table',
        text: 'Un clic vous installe et copie le lien d’invitation.',
      },
      {
        title: 'Partager le lien',
        text: 'Votre équipe l’ouvre et saisit un nom. Tout navigateur convient, un téléphone aussi.',
      },
      {
        title: 'Voter, puis révéler',
        text: 'Révélez quand tout le monde est prêt, ou laissez le dernier vote lancer un court compte à rebours.',
      },
    ],
  },
  open: {
    heading: 'Rien à croire sur parole',
    description:
      'Pas de logos à vous montrer. Chaque affirmation ici, vous pouvez la vérifier vous-même.',
    items: [
      {
        claim: 'Open source sous licence AGPLv3',
        fact: 'La salle, l’API et la configuration de la base de données sont publiques, ligne par ligne.',
        link: {
          text: 'Code source sur GitHub',
          href: 'https://github.com/jkrumm/free-planning-poker',
        },
      },
      {
        claim: 'À héberger vous-même',
        fact: 'Un fichier compose démarre la salle, l’API et PostgreSQL sur votre propre serveur.',
        link: {
          text: 'Auto-hébergement',
          href: '/self-hosting',
        },
      },
      {
        claim: 'Ni cookie ni bannière',
        fact: 'Les visites sont comptées par Umami sans cookie. L’historique connaît les places par numéro, jamais par nom.',
        link: {
          text: 'La confidentialité, en mots simples',
          href: '/privacy',
        },
      },
      {
        claim: 'Aucun vote visible avant la révélation',
        fact: 'Le serveur retient chaque carte : même l’onglet réseau du navigateur n’en montre aucune en avance.',
        link: {
          text: 'Le code qui les cache',
          href: 'https://github.com/jkrumm/free-planning-poker/blob/master/packages/room-core/src/project.ts',
        },
      },
    ],
  },
  free: {
    heading: 'L’offre gratuite, c’est tout le produit',
    description: 'Tout, et ses limites.',
    rows: [
      {
        what: 'Prix',
        detail: 'Gratuit, sans essai et sans publicité.',
      },
      {
        what: 'Tours et salles',
        detail: 'Aucune limite, ni pour l’un ni pour l’autre.',
      },
      {
        what: 'Personnes par salle',
        detail: '30 joueurs, plus 20 spectateurs.',
      },
      {
        what: 'Comptes',
        detail: 'Aucun. Chacun saisit un nom.',
      },
      {
        what: 'Jeux de cartes',
        detail:
          'Fibonacci, Fibonacci modifié, tailles de t-shirt et puissances de deux, avec les cartes abstention et pause.',
      },
      {
        what: 'Sujets',
        detail:
          'Saisissez-les, collez une liste ou déposez l’export CSV de votre outil : jusqu’à 200 par salle.',
      },
      {
        what: 'Pas encore là',
        detail:
          'Une app Jira et des webhooks vers Slack ou Teams. La feuille de route dit ce qui vient ensuite.',
      },
      {
        what: 'Qui paie',
        detail: 'Son mainteneur, avec l’aide des dons.',
      },
    ],
    roadmap: {
      text: 'La feuille de route',
      href: '/roadmap',
    },
  },
  questionsTitle: 'Les questions des équipes avant de commencer',
  questions: [
    {
      question: 'Le tour sur cette page est-il une vraie salle ?',
      answer:
        'C’est la vraie table, avec trois bots, jouée dans votre navigateur. Rien de ce que vous choisissez ne quitte cette page.',
    },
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
      question: 'Combien de personnes tiennent dans une salle ?',
      answer:
        'Jusqu’à 30 joueurs et 20 spectateurs. La personne qui anime la réunion peut rester spectateur.',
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
    room: 'Team Alpha',
    you: 'Vous',
    topics: [
      'Corriger la coquille de l’e-mail de bienvenue',
      'Exporter le rapport de sprint en CSV',
      'Se connecter avec un compte Google',
    ],
  },
  band: {
    title: 'Amenez votre équipe à la table.',
  },
}
