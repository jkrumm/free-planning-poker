// The landing page in French: every word of src/components/landing/page.astro and of its header and footer, in the
// terms of docs/v9/glossary-i18n.md. A draft until a speaker has read it (data/landing-languages.ts). The facts are
// the English page's (strings.landing.en.ts); change them together.
import type { ChromeStrings } from './strings.en.ts'
import type { LandingWords } from './strings.landing.en.ts'

export const chromeFr: ChromeStrings = {
  homeTitle: 'Planning poker en ligne gratuit, sans inscription | Free Planning Poker',
  navLabel: 'Navigation principale',
  footerLabel: 'Pied de page',
  draftLine: 'Brouillon : cette page n’est pas encore publiée.',
  menuLabel: 'Menu',
  skipLabel: 'Aller au contenu',
  theme: {
    group: 'Thème',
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
    glossary: {
      text: 'Glossaire',
      href: '/glossary',
    },
    analytics: {
      text: 'Analytics',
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
    built: {
      text: 'Comment c’est fait',
      href: '/how-it-is-built',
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
  builtWith: 'Construit avec {basalt} et {rollhook}',
  backToTop: 'Retour en haut',
  vs: {
    indexTitle: 'Comparatifs',
    href: '/vs',
  },
}

export const landingFr: LandingWords = {
  description:
    'Poker planning (scrum poker) gratuit\u00a0: partagez un lien, votez à cartes cachées, sans inscription. Tours illimités, open source.',
  motion: { pause: 'Mettre les animations en pause', play: 'Relancer les animations' },
  hero: {
    mark: 'Free-Planning-Poker.com',
    line: 'Estimez vos story points',
    text: 'Partagez un lien et estimez. Sans inscription, tours illimités.',
  },
  proof: {
    users: 'Utilisateurs',
    estimates: 'Estimations',
    caption: 'Apprécié par des équipes agiles du monde entier',
  },
  start: chromeFr.start,
  join: {
    heading: 'Rejoindre une salle existante',
    label: 'Lien, numéro ou nom',
    hint: 'Collez un lien d’invitation, ou saisissez le numéro à six chiffres de la salle ou son nom.',
    submit: 'Rejoindre la salle',
    invalid: 'Ce n’est ni un lien, ni un numéro, ni un nom de salle. Vérifiez-le et réessayez.',
  },
  back: {
    heading: 'Revenir à …',
    href: '/room',
  },
  live: {
    tag: 'Démo en direct',
  },
  game: {
    agreed: 'Voilà un tour complet.',
    agreedNext: 'Votre équipe retrouve cette même table, depuis n’importe quel navigateur.',
    near: 'Presque d’accord.',
    nearNext: 'Décidez d’une carte, ou revotez.',
    split: 'Pas encore d’accord.',
    splitNext:
      'Les personnes qui ont voté le plus bas et le plus haut s’expliquent d’abord, puis tout le monde revote.',
    noEstimate: 'Pas d’estimation à ce tour.',
    talkNext: 'On en discute, puis on revote.',
  },
  play: { first: 'Lancer le tour', again: 'Relancer le tour' },
  languages: 'Langue',
  features: {
    title: 'Tout pour estimer en équipe',
    result: {
      title: 'La carte de résultat',
      text: 'Qui a voté quelle carte, la moyenne, et qui doit s’expliquer en premier.',
    },
    link: {
      title: 'Un lien d’invitation',
      text: 'Ouvrez une salle et envoyez le lien. Personne n’a besoin de compte.',
      host: 'free-planning-poker.com',
      path: '/room/',
      room: 'team-alpha',
    },
    decks: {
      title: 'Jeux de cartes pour chaque équipe',
      text: 'Fibonacci, Fibonacci modifiée, tailles de T-shirt, puissances de deux ou vos propres valeurs. Chaque jeu contient la carte\u00a0? et la carte pause.',
      names: ['Fibonacci', 'Fibonacci modifiée', 'Tailles de T-shirt', 'Puissances de deux'],
    },
    topics: {
      title: 'Sujets facultatifs',
      text: 'Un tour n’exige aucun sujet. Saisissez-en un, ou collez une liste.',
      items: ['Nouvelles tentatives de paiement', 'Facture en PDF', 'Sujet sans titre'],
    },
    reactions: {
      title: 'Réactions',
      text: 'Lancez un emoji à un coéquipier ou sur la table.',
    },
    lock: {
      title: 'Salles protégées par mot de passe',
      text: 'Verrouillez une salle avec un mot de passe. Le lien d’invitation le contient.',
      label: 'Mot de passe',
      sample: 'orbit-4821',
    },
    spectators: {
      title: 'Spectateurs',
      text: 'Suivez la séance sans voter. Rejoignez le vote en un clic.',
    },
    timer: {
      title: 'Minuteur et révélation automatique',
      text: 'Lancez un compte à rebours, ou révélez dès que tout le monde a voté.',
      time: '0:42',
    },
    languages: {
      title: 'Six langues',
      text: 'La salle suit la langue du navigateur de chacun.',
    },
  },
  deck: {
    title: 'Créez votre jeu de cartes',
    text: 'Saisissez jusqu’à 20 cartes. Chaque carte est un nombre, ou un nom de 8 caractères au plus suivi de son nombre.',
    field: 'Votre jeu de cartes',
    examples: { fruit: 'Fruits', animals: 'Animaux' },
  },
  devices: {
    title: 'Fonctionne sur tous les appareils',
    text: 'Téléphone, tablette ou ordinateur portable\u00a0: la table s’adapte à l’écran.',
    figure: '30',
    figureText: 'personnes à la même table',
  },
  tickets: {
    title: 'Travaillez avec votre outil de suivi',
    text: 'Collez les tickets ou importez un CSV depuis Jira, Linear, Azure DevOps ou GitHub. Puis reportez les estimations dans votre outil.',
    from: 'Tickets issus de',
    tools: ['Jira', 'Linear', 'Azure DevOps', 'GitHub'],
    in: {
      title: 'Coller ou importer',
      text: 'Collez les clés ou les liens des tickets, un par ligne, ou déposez l’export CSV de votre outil. Chaque clé et chaque lien reste attaché à son sujet.',
      items: [
        'FPP-214 Nouvelles tentatives de paiement',
        'FPP-215 Facture en PDF',
        'FPP-216 Connexion SSO',
        'FPP-217 Mode sombre',
      ],
    },
    out: {
      title: 'Copier ou exporter',
      text: 'Chaque sujet avec sa valeur finale\u00a0: à copier en Markdown ou à exporter en CSV.',
      formats: ['Markdown', 'CSV'],
      rows: [
        { key: 'FPP-214', value: '5' },
        { key: 'FPP-215', value: '3' },
        { key: 'FPP-216', value: '8' },
      ],
    },
    planned: {
      flag: 'Prévu',
      text: 'Les connexions à Jira et Linear viendront après le lancement.',
    },
  },
  open: {
    title: 'Open source et vie privée',
    text: 'Le code est public, et une salle ne demande qu’un nom.',
    items: [
      {
        icon: 'code',
        title: 'Open source',
        text: 'Le code est sur GitHub, sous licence AGPL-3.0.',
      },
      {
        icon: 'map',
        title: 'Hébergez-le vous-même',
        text: 'Hébergez votre copie sur votre propre serveur.',
      },
      { icon: 'user', title: 'Sans compte', text: 'Ouvrez une salle et partagez le lien.' },
      {
        icon: 'cookie',
        title: 'Nous ne déposons aucun cookie',
        text: 'Rien à accepter, donc pas de bandeau.',
      },
      {
        icon: 'eye',
        title: 'Votes cachés',
        text: 'Aucune carte ne quitte le serveur avant la révélation.',
      },
      { icon: 'ban', title: 'Sans publicité', text: 'Aucune sur le site, aucune dans la salle.' },
    ],
    links: [
      { text: 'Code sur GitHub', href: 'https://github.com/jkrumm/free-planning-poker' },
      { text: 'Auto-hébergement', href: '/self-hosting' },
      { text: 'Politique de confidentialité', href: '/privacy' },
    ],
  },
  guide: {
    title: 'Guide du planning poker',
    text: 'Comment se déroule un tour, quel jeu de cartes choisir et que faire quand les votes divergent.',
    link: { text: 'Lire le guide', href: '/guide' },
    chapters: [
      { text: 'Un tour, pas à pas', href: '/guide#a-planning-poker-round-step-by-step' },
      { text: 'Jeux de cartes et échelles', href: '/guide#decks-and-scales' },
      {
        text: 'Les story points, et pourquoi ne pas compter en heures',
        href: '/guide#story-points-and-why-not-hours',
      },
      { text: 'Ce que signifie un écart', href: '/guide#what-a-spread-means' },
      { text: 'Planning poker à distance', href: '/guide#remote-planning-poker' },
    ],
  },
  contact: {
    title: 'Contactez-moi',
    text: 'Un avis, une question ou une fonctionnalité qui vous manque\u00a0: je lis chaque message.',
    ways: [
      {
        icon: 'mail',
        text: 'Écrivez-moi',
        note: 'Le formulaire de contact\u00a0: c’est moi qui réponds',
        href: '/contact',
      },
      {
        icon: 'code',
        text: 'Ouvrir une issue',
        note: 'Un bug ou une fonctionnalité, sur GitHub',
        href: 'https://github.com/jkrumm/free-planning-poker/issues',
      },
      {
        icon: 'map',
        text: 'Voir la feuille de route',
        note: 'Ce qui arrive, ce qui est nouveau',
        href: '/roadmap',
      },
    ],
  },
  compare: {
    heading: 'Comparatif de planning poker',
    columns: {
      tool: 'Outil',
      account: 'Compte',
      rounds: 'Tours',
      ads: 'Publicité',
      cookies: 'Cookies',
      seats: 'Personnes par salle',
    },
    ours: {
      account: 'Aucun',
      rounds: 'Sans limite',
      ads: 'Aucune',
      cookies: 'Nous n’en posons aucun',
      seats: '30 personnes',
    },
    tools: {
      kollabe: {
        account: 'Aucun pour rejoindre',
        rounds: '4 réunions par mois',
        ads: 'Sans publicité',
        cookies: 'Oui, Microsoft Clarity',
        seats: '10',
      },
      parabol: {
        account: 'Inscription pour commencer',
        rounds: '10 réunions par mois',
        ads: 'Aucune constatée hors réunions',
        cookies: 'Oui, suivi par des tiers',
        seats: 'Utilisateurs illimités par équipe',
      },
      planitpoker: {
        account: 'Facultatif',
        rounds: 'Sans limite',
        ads: 'Aucune constatée',
        cookies: 'Cookies de session',
        seats: '7',
      },
      'planning-poker-online': {
        account: 'Aucun',
        rounds: '9 tours par partie',
        ads: 'Aucune constatée\u00a0; traceurs publicitaires',
        cookies: 'Oui, avec bandeau',
        seats: 'Sans limite',
      },
      'planningpoker-live': {
        account: 'Aucun',
        rounds: '1 crédit par salle',
        ads: 'Avec les crédits de départ',
        cookies: 'Oui, Google Analytics',
        seats: 'Sans limite',
      },
      scrumpokerplay: {
        account: 'Aucun',
        rounds: 'Aucune limite indiquée',
        ads: 'Aucune constatée',
        cookies: 'Un cookie par salle',
        seats: '50',
      },
      theplanningpoker: {
        account: 'Aucun',
        rounds: 'Sans limite',
        ads: 'Aucune constatée',
        cookies: 'Google Analytics, si accepté',
        seats: '30, spectateurs compris',
      },
    },
  },
  demo: {
    room: 'Équipe Alpha',
    you: 'Vous',
    game: [
      'Coquille dans l’e-mail d’accueil',
      'Exporter le rapport de sprint en CSV',
      'Se connecter avec un compte Google',
    ],
    topic: 'Paiement\u00a0: payer avec une carte enregistrée',
    queue: ['Exporter le rapport de sprint en CSV', 'Mode sombre pour la page des réglages'],
    topics: {
      result: 'Recherche par numéro de client',
      phone: 'E-mails d’accueil pour les nouvelles équipes',
    },
  },
  close: {
    title: 'Partagez un lien et estimez',
    text: 'Sans inscription, tours illimités, open source.',
  },
}
