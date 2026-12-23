// About, contact and self-hosting in French, in the terms of docs/v9/glossary-i18n.md (vous). A draft until a speaker has
// read it (data/landing-languages.ts). The facts and the links are the English words' (strings.pages.ts); change them
// together. Commands, file names and settings stay as they are.
import type { PageWords } from './strings.pages.ts'

export const page: PageWords = {
  about: {
    title: 'À propos',
    description:
      'Johannes Krumm maintient Free Planning Poker. Pourquoi le projet existe, comment les pages de ce site sont écrites et sourcées et comment contribuer.',
    headline: 'Le mainteneur de Free Planning Poker',
    lead: 'Qui développe Free Planning Poker, comment les pages de ce site sont écrites et vérifiées, et comment vous pouvez aider.',
    intro:
      'Je m’appelle Johannes Krumm, je développe et j’exploite Free Planning Poker. Il est gratuit, open source et non commercial, et je l’exploite à titre privé. Mon code est sur [github.com/jkrumm](https://github.com/jkrumm).',
    why: {
      heading: 'L’idée de départ',
      text: 'Une équipe qui veut estimer ensemble devrait avoir besoin d’un lien, pas d’une inscription. Vous ouvrez une salle, partagez le lien et estimez : sans compte, sans publicité, sans limite de tours ni de salles. Le projet a commencé en février 2023. Je paie les serveurs moi-même, et l’outil restera toujours gratuit.',
    },
    writing: {
      heading: 'Écrire et vérifier',
      text: 'Des agents de code IA écrivent une grande partie du code et rédigent le brouillon d’une grande partie des textes de ce site. Je fixe la direction et je réponds de ce qui est publié ici.',
      items: [
        'Les entrées du glossaire et les comparatifs indiquent leurs sources avec la date de lecture de chacune.',
        'Des tests automatisés tournent à chaque changement, dont un qui échoue sur un lien cassé entre les pages du site.',
        'Si quelque chose est faux, [écrivez-moi avec le formulaire de contact](/contact) et je le corrigerai.',
      ],
    },
    code: {
      heading: 'Le dépôt',
      text: 'La salle, l’API et ce site sont dans un même dépôt, [jkrumm/free-planning-poker](https://github.com/jkrumm/free-planning-poker), sous licence [AGPLv3](/imprint#license). Vous pouvez [l’exécuter vous-même](/self-hosting). [Comment c’est fait](/how-it-is-built) montre les règles et le simulateur à l’œuvre, en anglais.',
    },
    contribute: {
      heading: 'Contribuer',
      text: 'Signalez un bug ou proposez quelque chose dans une [issue GitHub](https://github.com/jkrumm/free-planning-poker/issues). Ouvrez-en une avant un changement important. Le [guide de développement](https://github.com/jkrumm/free-planning-poker/blob/master/docs/development.md#contributing) liste les étapes que suit un changement.',
    },
  },
  contact: {
    title: 'Contact',
    description:
      'Questions, suggestions ou avis sur Free Planning Poker : écrivez au mainteneur avec ce formulaire ou ouvrez une issue sur GitHub.',
    heading: 'Contact',
    intro: 'Vous avez des questions, des suggestions ou un avis ? Je serais ravi de vous lire !',
    contribute:
      'Free Planning Poker est un projet open source, et les contributions de la communauté sont les bienvenues. Si vous voulez aider, écrivez-moi ou créez une issue sur GitHub.',
    issue: 'Créer une issue GitHub',
    name: { label: 'Nom', placeholder: 'Votre nom' },
    email: { label: 'E-mail', placeholder: 'Votre adresse e-mail' },
    subject: { label: 'Objet', placeholder: 'Objet' },
    message: { label: 'Message', placeholder: 'Votre message' },
    send: 'Envoyer le message',
    status: {
      sending: 'Envoi de votre message…',
      sent: 'E-mail envoyé. Merci pour votre message, je vous réponds dès que possible.',
      invalid: 'E-mail non envoyé : vérifiez les champs et réessayez.',
      busy: 'E-mail non envoyé : trop de messages en peu de temps. Réessayez dans quelques minutes.',
      unavailable:
        'E-mail non envoyé : un problème est survenu, réessayez plus tard. Vous pouvez aussi créer une issue sur GitHub (lien ci-dessus).',
    },
    privacy:
      'Ce que le formulaire envoie, et à qui, est décrit sur la [page de confidentialité](/privacy#contact-form).',
  },
  selfHosting: {
    title: 'Auto-hébergement',
    description:
      'Exécutez Free Planning Poker sur votre machine avec un fichier compose : l’image publiée et PostgreSQL, lancés en quelques commandes.',
    heading: 'Auto-hébergement',
    intro:
      'Free Planning Poker est open source (AGPLv3). La salle, l’API et la base de données tournent à partir d’un seul fichier compose : l’image publiée de l’application et un conteneur PostgreSQL 18 avec un volume pour ses données. Un workflow suit cette page chaque nuit sur une machine neuve : les commandes ci-dessous sont donc celles qui fonctionnent.',
    needs: {
      heading: 'Ce qu’il vous faut',
      items: [
        'Docker avec Compose v2, la commande `docker compose`, sous Linux avec un processeur amd64.',
        '`curl` et `openssl` pour les commandes ci-dessous ; environ 1 Go de mémoire pour les deux conteneurs.',
      ],
    },
    start: {
      heading: 'Démarrer',
      intro:
        'Les commandes récupèrent le fichier compose et les réglages d’exemple, écrivent deux secrets générés dans `.env` et démarrent les deux conteneurs. Elles attendent que les deux soient opérationnels.',
      open: 'Ouvrez ensuite [http://localhost:7740/room](http://localhost:7740/room), créez une salle et partagez son lien. Les salles sont dans le volume Docker `free-planning-poker_postgres-data` et survivent donc à un redémarrage de la machine.',
      secrets:
        'Sans les deux secrets, `docker compose up` s’arrête et nomme celui qui manque. Tous les autres réglages ont une valeur par défaut ; `.env.example` liste chacun avec ce qui se passe quand il n’est pas défini. Les fichiers sont dans le [dossier deploy](https://github.com/jkrumm/free-planning-poker/tree/master/deploy) du dépôt.',
    },
    domain: {
      heading: 'Votre propre domaine',
      text: 'Le port n’est publié que sur cette machine. Pour y accéder depuis d’autres, placez un reverse proxy devant, ou mettez `FPP_BIND=0.0.0.0` dans `.env`. Définissez ensuite `ALLOWED_ORIGINS` avec l’adresse que les gens saisissent, par exemple `https://poker.example.com` : la salle refuse un navigateur dont l’origine n’est pas listée. Derrière un proxy qui place l’adresse du client dans un en-tête, nommez l’en-tête dans `CLIENT_IP_HEADER`.',
    },
    update: {
      heading: 'Mettre à jour',
      text: 'L’image est `ghcr.io/jkrumm/free-planning-poker`. `latest` est le dernier build de la branche principale, `9.0.0` et les suivantes sont des versions publiées, et `sha-` suivi des sept premiers caractères d’un commit désigne ce commit précis. Définissez `FPP_IMAGE` dans `.env` pour rester sur l’un d’eux. La base de données est migrée au démarrage du nouveau conteneur.',
    },
    backup: {
      heading: 'Sauvegarder et restaurer',
      text: 'Sauvegardez avec un dump de la base de données, pas une copie du volume : une copie faite pendant que PostgreSQL tourne peut être illisible. Le dump est un seul fichier compressé.',
      restore: 'Pour restaurer, arrêtez l’application, chargez le dump et redémarrez-la.',
    },
    more: 'Chaque fonction de la salle est décrite dans la [documentation](/docs). Le code se trouve dans le [dépôt GitHub](https://github.com/jkrumm/free-planning-poker).',
    notIncluded: {
      heading: 'Ce qui n’est pas inclus',
      items: [
        '**Un proxy TLS.** L’application parle HTTP non chiffré. Placez devant elle Caddy, nginx, Traefik ou le répartiteur de charge de votre cloud, et laissez les mises à niveau WebSocket activées.',
        '**L’analytics.** L’image n’envoie rien à Umami ni à un autre hôte d’analytics, et aucun ne tourne à côté.',
        '**La télémétrie.** Désactivée tant que vous ne définissez pas `OTEL_EXPORTER_OTLP_ENDPOINT` vers votre propre collecteur OpenTelemetry, que vous exécutez vous-même.',
        '**Le courrier pour le formulaire de contact.** Le formulaire répond qu’il est indisponible tant qu’aucune passerelle mail n’est définie dans `.env`.',
        '**Une image pour arm64.** L’image publiée n’existe que pour amd64.',
      ],
    },
  },
}
