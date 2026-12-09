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
    'Planning poker gratuit pour les équipes agiles : ouvrez une salle, partagez le lien et estimez ensemble les story points. Sans compte, sans limite de tours, open source.',
  languages: 'Langue',
  hero: {
    eyebrow: 'Planning poker gratuit et open source',
    title: 'Estimez ensemble, installés en quelques secondes',
    description:
      'Ouvrez une salle, partagez le lien, votez. Sans compte ni limite de tours, et personne ne voit une carte avant la révélation.',
    figure:
      'Une salle en action : six personnes votent, les cartes montrent un écart de 3 à 13, et le second tour tombe d’accord sur 5.',
  },
  start: {
    text: 'Commencer à estimer',
    href: '/room/new',
  },
  join: {
    heading: 'Rejoindre une salle',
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
  claims: {
    heading: 'Cinq promesses que vous pouvez vérifier',
    description:
      'Chacune est tenue par la façon dont le produit est construit, et non par un réglage.',
    items: [
      {
        claim: 'De cette page à une place en moins de 10 secondes',
        fact: 'Un clic sur « Commencer à estimer », un champ pour le nom, sans compte ni boîte de dialogue entre les deux.',
      },
      {
        claim: 'Aucune limite de tours ni de salles, et aucune publicité',
        fact: 'Tours et salles illimités, et 30 joueurs par salle, là où les offres gratuites ailleurs s’arrêtent entre 7 et 10. Rien n’est payant.',
      },
      {
        claim: 'Personne ne voit un vote avant la révélation',
        fact: 'Pas même dans l’onglet réseau du navigateur : le serveur retient chaque carte jusqu’à la révélation.',
      },
      {
        claim:
          'Pas de compte, pas de cookie, pas de bandeau, et aucun nom dans aucun enregistrement',
        fact: 'Les visites sont comptées par Umami sans cookie. L’historique connaît les places par numéro, jamais par nom.',
      },
      {
        claim: 'Recharger la page ne vous coûte jamais votre place ni votre vote',
        fact: 'Un téléphone en veille ou une nouvelle version du serveur non plus : votre place vous attend.',
      },
    ],
  },
  features: {
    heading: 'Le vrai produit, en marche',
    description:
      'Chaque vignette est la table du produit dans une salle simulée, rien n’est enregistré : ni vidéo ni capture d’écran.',
    reveal: {
      title: 'La révélation montre l’écart',
      text: 'Les cartes se retournent d’une seule vague et le résultat affiche chaque carte avec la personne qui l’a jouée : l’écart se lit en premier.',
    },
    decks: {
      title: 'Un jeu de cartes pour chaque équipe',
      text: 'Fibonacci, Fibonacci modifiée, tailles de t-shirt et puissances de deux. Les tailles de t-shirt correspondent à des nombres de Fibonacci, si bien que tous les résultats se comparent.',
      switch: 'Jeu de cartes',
      names: {
        fibonacci: 'Fibonacci',
        'modified-fibonacci': 'Modifiée',
        't-shirt': 'T-shirt',
        'powers-of-two': 'Puissances de 2',
      },
    },
    grow: {
      title: 'De 3 à 30 places',
      text: 'La table passe à des places plus petites à mesure que la salle se remplit, et une place absente ne retarde jamais la révélation.',
    },
    insights: {
      title: 'Des statistiques à chaque tour',
      text: 'Une salle d’exemple de douze sujets : combien de fois elle est tombée d’accord et sur quelles cartes elle a fixé ses valeurs, d’après ses tours.',
      agreed: '{agreed} sur {rounds}',
      summary: '{label} : {value}',
      topics: '{count, plural, one {# sujet} many {# de sujets} other {# sujets}}',
    },
    invite: {
      title: 'Une salle verrouillée, un seul lien',
      text: 'Verrouillez une salle avec un mot de passe. Le lien d’invitation le contient : qui a le lien entre directement.',
    },
  },
  round: {
    heading: 'Comment se déroule un tour',
    description: 'Quatre étapes de cette page à une estimation décidée.',
    step: '{no}. {title}',
    steps: [
      {
        title: 'Ouvrez une salle',
        text: '« Commencer à estimer » vous installe aussitôt et copie le lien d’invitation.',
      },
      {
        title: 'Partagez le lien',
        text: 'Votre équipe l’ouvre et saisit un nom. Pas de compte, pas d’application.',
      },
      {
        title: 'Votez',
        text: 'Chacun choisit une carte. Personne ne voit les cartes des autres avant la révélation.',
      },
      {
        title: 'Révélez et décidez',
        text: 'En cas de consensus, le sujet est décidé tout seul. En cas d’écart, on voit qui a voté le plus bas et le plus haut, et un clic fixe la valeur ou relance un vote.',
      },
    ],
  },
  open: {
    heading: 'Open source, et à héberger vous-même',
    text: 'Free Planning Poker est open source sous licence AGPLv3. La salle, l’API et la base de données tournent à partir d’un seul fichier compose sur votre propre serveur.',
    repository: {
      text: 'Code source sur GitHub',
      href: 'https://github.com/jkrumm/free-planning-poker',
    },
    selfHosting: {
      text: 'Auto-hébergement avec un fichier compose',
      href: '/self-hosting',
    },
    licence: {
      text: 'La licence',
      href: '/imprint#license',
    },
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
      question: 'Combien de personnes tiennent dans une salle ?',
      answer:
        'Jusqu’à 30 joueurs et 20 spectateurs. La personne qui anime la réunion peut rester spectateur.',
    },
    {
      question: 'Quelqu’un peut-il voir mon vote avant la révélation ?',
      answer:
        'Non. Le serveur garde chaque carte cachée jusqu’à la révélation : même l’onglet réseau d’un navigateur ne montre le vote de personne d’autre.',
    },
    {
      question: 'Puis-je garder une salle privée ?',
      answer:
        'Oui. Verrouillez-la avec un mot de passe. Le lien d’invitation le contient ; qui n’a que le numéro ou le nom doit le saisir.',
    },
    {
      question: 'Pouvons-nous l’héberger sur notre propre serveur ?',
      answer:
        'Oui. Un fichier compose démarre la salle, l’API et PostgreSQL. La page d’auto-hébergement donne les commandes.',
    },
    {
      question: 'Qu’enregistre-t-il à mon sujet ?',
      answer:
        'Les visites sont comptées par Umami sans cookie. Aucun vote, nom, salle ni mot de passe n’atteint jamais les statistiques, et l’historique connaît les places par numéro.',
    },
  ],
  demo: {
    room: 'Équipe Alpha',
    topic: 'Paiement : payer avec une carte enregistrée',
    queue: ['Exporter le rapport de sprint en CSV', 'Mode sombre pour la page des réglages'],
    topics: {
      reveal: 'Recherche par numéro de client',
      grow: 'Planification trimestrielle : équipe paiements',
      decks: 'E-mails d’accueil pour les nouvelles équipes',
      invite: 'Notes de version dans l’application',
    },
    slug: 'team-alpha',
    password: 'orbit-42',
  },
  band: {
    title: 'Votre prochaine estimation commence ici',
    text: 'Un clic, un lien à partager, sans compte.',
  },
}
