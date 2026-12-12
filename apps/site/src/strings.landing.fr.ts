// The landing page in French: every word of src/components/landing/page.astro and of its header and footer, in the
// terms of docs/v9/glossary-i18n.md. A draft until a speaker has read it (data/landing-languages.ts). The facts are
// the English page's (strings.landing.en.ts); change them together.
import type { ChromeStrings } from './strings.en.ts'
import type { LandingWords } from './strings.landing.en.ts'

export const chromeFr: ChromeStrings = {
  homeTitle: 'Free Planning Poker en ligne | Sans inscription',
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
    'Planning poker gratuit pour les équipes agiles : ouvrez une salle, partagez le lien, votez en secret et révélez ensemble. Sans compte, sans limite de tours, open source.',
  hero: {
    // Two sentences, so a wide page breaks the headline between them.
    title: 'Planning poker gratuit.',
    claim: 'Sans compte, sans limite de tours.',
    friction:
      'Pour les affinages à distance : sans inscription, sans publicité, sans bandeau de cookies, et aucune carte n’atteint un navigateur avant la révélation.',
  },
  // The row under the table. The figures are src/data/v1-figures.ts, filled in with their day.
  facts: {
    users: 'personnes ont planifié avec la version 1',
    estimations: 'estimations avec la version 1',
    release: 'dernière version, {day}',
    licence: 'licence open source',
    read: 'Lu le {day}',
  },
  game: {
    topicOf: 'Sujet {no} sur {count}',
    pick: 'Choisissez votre carte pour jouer le tour.',
    agreed: 'Voilà un tour complet.',
    agreedNext: 'Votre équipe joue à cette même table, depuis n’importe quel navigateur.',
    near: 'Presque d’accord.',
    nearNext: 'Décidez d’une carte, ou revotez.',
    split: 'Pas encore d’accord.',
    splitNext:
      'La carte la plus basse et la plus haute s’expliquent d’abord, puis tout le monde revote.',
    noEstimate: 'Pas d’estimation à ce tour.',
    talkNext: 'On en discute, puis on revote.',
    start: { text: 'Lancer une vraie table', href: chromeFr.start.href },
    skip: 'Passer le tour : lancer une vraie table',
    sound: 'Son',
  },
  play: { first: 'Jouer le tour', again: 'Rejouer le tour' },
  languages: 'Langue',
  start: {
    text: 'Commencer à estimer',
    href: '/room/new',
  },
  join: {
    heading: 'Vous avez une invitation ? Rejoignez une salle',
    label: 'Lien, numéro ou nom',
    hint: 'Collez un lien d’invitation, ou saisissez le numéro à six chiffres de la salle ou son nom.',
    submit: 'Rejoindre la salle',
    invalid: 'Ce n’est ni un lien, ni un numéro, ni un nom de salle. Vérifiez-le et réessayez.',
  },
  back: {
    heading: 'Revenir à …',
    all: 'Les salles que vous avez ouvertes sur cet appareil',
    href: '/room',
  },
  features: {
    table: {
      title: 'Personne ne voit un vote avant la révélation.',
      text: 'Pas même votre navigateur. Le serveur retient les cartes des autres : aucun message que vous recevez ne les porte avant la révélation.',
      proof: {
        before: 'Avant la révélation : un vote désigne la place, jamais la carte',
        more: 'et {count} autres, un par vote',
        after: 'À la révélation : toutes les cartes d’un coup',
        check:
          'Vérifiez : ouvrez une salle, rejoignez-la comme une deuxième personne depuis une fenêtre privée, ouvrez les outils de développement dans l’une, choisissez sous Réseau le socket /api/ws/… et lisez ce qui arrive pendant que l’autre vote.',
        window: 'Réseau : /api/ws',
        captured: 'Capturé dans une salle locale par ce script',
      },
    },
    result: {
      title: 'L’écart se lit en premier.',
      text: 'Le résultat se construit à côté de la table : la répartition des votes, leur écart et qui a voté quoi.',
      points: [
        'L’écart, dessiné en barres',
        'Chaque carte, avec qui l’a jouée',
        'La moyenne et la valeur retenue',
      ],
    },
    phone: {
      title: 'Vos cartes sont à portée du pouce.',
      text: 'Sur téléphone, la table se dresse à la verticale et votre main attend en bas.',
      points: [
        'Des cartes assez grandes pour le pouce',
        'Les autres restent sur la bande latérale',
        'Révéler et revoter, à portée de main',
      ],
    },
  },
  open: {
    heading: 'Open source, de bout en bout.',
    text: 'La salle, le serveur et cette page sont publics sous l’AGPLv3. Lisez le code, faites-le tourner sur votre propre serveur ou modifiez-le.',
    links: [
      { term: 'Licence', text: 'AGPLv3', href: '/imprint#license' },
      {
        term: 'Code source',
        text: 'github.com/jkrumm/free-planning-poker',
        href: 'https://github.com/jkrumm/free-planning-poker',
      },
      { term: 'Auto-hébergement', text: 'Un seul fichier compose', href: '/self-hosting' },
    ],
    kept: {
      heading: 'Ce que garde une salle',
      items: [
        'Les tours joués : la carte de chaque place par numéro, l’écart et la valeur finale.',
        'Son nom, ses réglages et ses sujets.',
        'Les noms et les votes non révélés, pendant six heures après le dernier événement.',
      ],
    },
    never: {
      heading: 'Ce qui n’est jamais enregistré',
      items: [
        'Un compte, une adresse e-mail ou un mot de passe.',
        'Votre nom dans l’historique, qui compte les places par numéro.',
        'Un cookie, une publicité ou un traceur tiers.',
      ],
    },
    privacy: { text: 'Tous les détails, sur la page de confidentialité', href: '/privacy' },
  },
  compare: {
    heading: 'Où s’arrêtent les offres gratuites.',
    caption: 'Offres gratuites comparées',
    columns: {
      tool: 'Outil',
      account: 'Compte',
      rounds: 'Tours',
      ads: 'Publicité',
      cookies: 'Cookies',
      seats: 'Personnes par salle',
      ahead: 'Mieux que nous sur',
    },
    ours: {
      account: 'Aucun',
      rounds: 'Sans limite',
      ads: 'Aucune',
      cookies: 'Nous n’en posons aucun',
      seats: '30 joueurs',
    },
    tools: {
      kollabe: {
        account: 'Aucun pour rejoindre',
        rounds: '4 réunions par mois',
        ads: 'Sans publicité',
        cookies: 'Oui, Microsoft Clarity',
        seats: '10',
        ahead: 'Jira, GitHub, Azure DevOps et Linear',
      },
      parabol: {
        account: 'Inscription pour commencer',
        rounds: '10 réunions par mois',
        ads: 'Non précisé',
        cookies: 'Oui, suivi par des tiers',
        seats: 'Non précisé par salle',
        ahead: 'Jira, GitHub, GitLab',
      },
      planitpoker: {
        account: 'Facultatif',
        rounds: 'Sans limite',
        ads: 'Non précisé',
        cookies: 'Cookies de session',
        seats: '7',
        ahead: 'Pas de limite de joueurs, avec Premium',
      },
      'planning-poker-online': {
        account: 'Aucun',
        rounds: '9 tours par partie',
        ads: 'Non précisé',
        cookies: 'Oui, avec bandeau',
        seats: 'Sans limite',
        ahead: 'Linear, extension Jira',
      },
      'planningpoker-live': {
        account: 'Aucun',
        rounds: '1 crédit par salle',
        ads: 'Sur les crédits de départ',
        cookies: 'Oui, Google Analytics',
        seats: 'Sans limite',
        ahead: 'Applications Zoom, Teams, Meet, Webex',
      },
      scrumpokerplay: {
        account: 'Aucun',
        rounds: 'Aucune limite indiquée',
        ads: 'Non précisé',
        cookies: 'Un cookie par salle',
        seats: '50',
        ahead: 'Chat d’équipe',
      },
      theplanningpoker: {
        account: 'Aucun',
        rounds: 'Sans limite',
        ads: 'Non précisé',
        cookies: 'Google Analytics, si accepté',
        seats: '30, observateurs compris',
        ahead: 'Des titres en fin de séance',
      },
    },
    footnote: 'Chaque case renvoie à la page où elle a été lue, le {day}.',
  },
  questionsTitle: 'Les questions des équipes avant de commencer.',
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
      question: 'Mon équipe doit-elle installer quelque chose ?',
      answer: 'Non. Le lien s’ouvre dans un navigateur récent, sur un ordinateur ou un téléphone.',
    },
    {
      question: 'Puis-je garder une salle privée ?',
      answer:
        'Oui. Verrouillez-la avec un mot de passe. Le lien d’invitation le contient ; qui n’a que le numéro ou le nom doit le saisir.',
    },
    {
      question: 'Qui voit les votes ?',
      answer:
        'Personne, avant la révélation. Le serveur retient chaque carte. L’historique garde les cartes par numéro de place, jamais par nom.',
    },
  ],
  demo: {
    room: 'Équipe Alpha',
    you: 'Vous',
    game: [
      'Corriger la coquille de l’e-mail de bienvenue',
      'Exporter le rapport de sprint en CSV',
      'Se connecter avec un compte Google',
    ],
    topic: 'Paiement : payer avec une carte enregistrée',
    queue: ['Exporter le rapport de sprint en CSV', 'Mode sombre pour la page des réglages'],
    topics: {
      result: 'Recherche par numéro de client',
      phone: 'E-mails d’accueil pour les nouvelles équipes',
    },
  },
  band: {
    title: 'Votre prochaine estimation commence ici.',
    text: 'Un clic, un lien à partager, sans compte.',
  },
}
