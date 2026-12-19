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
  motion: { pause: 'Mettre en pause', play: 'Reprendre' },
  hero: {
    title: 'Free Planning Poker',
    text: 'Estimez les story points avec votre équipe en quelques secondes. Sans inscription, sans publicité, open source.',
    hint: 'Choisissez une carte ci-dessous et jouez un tour avec trois coéquipiers.',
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
    title: 'Ce que fait la salle',
    text: 'Tout ce qu’il faut à un affinage, de la première carte à l’export CSV.',
    result: {
      title: 'La carte de résultat',
      text: 'Qui a joué quelle carte, la moyenne et qui devrait s’expliquer en premier.',
    },
    phone: {
      title: 'Prête pour le mobile',
      text: 'Une vraie table dans un téléphone\u00a0: choisissez une carte et jouez un tour ici même.',
    },
    tracker: {
      title: 'Des sujets issus de votre outil',
      text: 'Collez des clés de tickets ou des liens, ou importez l’export CSV de Jira, Linear, GitHub ou Azure DevOps. La salle garde chaque clé et chaque lien.',
      items: [
        'FPP-214 Relances de paiement',
        'FPP-215 Facture en PDF',
        'FPP-216 Connexion SSO',
        'FPP-217 Mode sombre',
      ],
      note: 'Les résultats repartent par copie\u00a0: Markdown ou CSV.',
      link: { text: 'Comment ajouter des sujets', href: '/docs/topics' },
    },
    reactions: { title: 'Réactions', text: 'Lancez un emoji à un collègue ou sur la table.' },
    lock: {
      title: 'Salles avec mot de passe',
      text: 'Verrouillez une salle avec un mot de passe. Le lien d’invitation le contient.',
      label: 'Mot de passe',
    },
    decks: {
      title: 'Jeux de cartes flexibles',
      text: 'Fibonacci, tailles de T-shirt, puissances de deux ou vos propres cartes.',
      names: ['Fibonacci', 'Tailles de T-shirt', 'Puissances de deux'],
    },
    more: [
      {
        time: '0:42',
        title: 'Minuteur et révélation auto',
        text: 'Les tours finissent à l’heure, les cartes se retournent seules.',
      },
      { title: 'Observateurs', text: 'Suivre la table sans carte.' },
      { title: 'Fixer une valeur', text: 'Arrêter l’estimation du sujet.' },
      { title: 'Statistiques', text: 'Tours, consensus et écart par séance.' },
      {
        title: 'Export et copie',
        text: 'Copiez le récapitulatif en Markdown ou exportez-le en CSV.',
      },
    ],
    languages: {
      title: 'Six langues',
      text: 'La salle suit la langue du navigateur de chaque personne.',
    },
  },
  privacy: {
    title: 'Votre vie privée protégée',
    text: 'Sans compte, sans publicité, nous n’installons aucun cookie, et aucune carte ne quitte le serveur avant la révélation.',
    policy: { text: 'Politique de confidentialité', href: '/privacy' },
    source: { text: 'Code sur GitHub', href: 'https://github.com/jkrumm/free-planning-poker' },
    items: [
      { icon: 'user', title: 'Sans inscription', text: 'Ouvrez une salle et partagez le lien.' },
      { icon: 'cookie', title: 'Aucun cookie posé', text: 'Rien à accepter, donc pas de bandeau.' },
      { icon: 'ban', title: 'Sans publicité', text: 'Rien sur la page ne vend votre attention.' },
      {
        icon: 'eye',
        title: 'Votes cachés',
        text: 'Aucune carte ne quitte le serveur avant la révélation.',
      },
      { icon: 'code', title: 'Open source', text: 'Chaque ligne est publique sur GitHub.' },
    ],
  },
  guide: {
    title: 'Guide du planning poker',
    text: 'Comment les story points et le planning poker aident une équipe à s’accorder sur une estimation.',
    link: { text: 'Lire le guide', href: '/guide' },
    chapters: [
      { text: 'Un tour, pas à pas', href: '/guide#a-planning-poker-round-step-by-step' },
      { text: 'Jeux de cartes et échelles', href: '/guide#decks-and-scales' },
      {
        text: 'Story points, et pourquoi pas des heures',
        href: '/guide#story-points-and-why-not-hours',
      },
      { text: 'Ce que signifie un écart', href: '/guide#what-a-spread-means' },
      { text: 'Planning poker à distance', href: '/guide#remote-planning-poker' },
    ],
  },
  contact: {
    title: 'Contactez-nous',
    text: 'Un avis, une question ou une fonction qui manque\u00a0: nous lisons chaque message.',
    ways: [
      {
        icon: 'mail',
        text: 'Écrivez-nous',
        note: 'Le formulaire de contact, une personne répond',
        href: '/contact',
      },
      {
        icon: 'code',
        text: 'Ouvrir une issue',
        note: 'Un bug ou une fonction, sur GitHub',
        href: 'https://github.com/jkrumm/free-planning-poker/issues',
      },
      {
        icon: 'map',
        text: 'Voir la feuille de route',
        note: 'Ce qui arrive et ce qui vient de sortir',
        href: '/roadmap',
      },
    ],
  },
  compare: {
    heading: 'Offres gratuites comparées',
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
  close: {
    title: 'Votre prochaine estimation commence ici',
    text: 'Un clic, un lien à partager.',
  },
}
