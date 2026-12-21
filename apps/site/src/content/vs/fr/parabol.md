---
title: "Alternative à Parabol : Free Planning Poker"
description: "Parabol est une suite de réunions, avec Jira, GitHub et GitLab, gratuite pour 2 équipes. Free Planning Poker : une salle, aucun compte. Faits datés et liés."
published: 2026-11-22
updated: 2026-12-21
checked: 2026-12-21
verdict: "Free Planning Poker, c’est l’estimation rapide, sans configuration et sans rien à compter ; prenez Parabol si les estimations doivent arriver dans Jira, GitHub ou GitLab, ou si votre équipe veut des rétrospectives dans le même outil."
tool:
  name: "Parabol"
  url: "https://www.parabol.co/"
  origins:
    - "https://www.parabol.co/"
    - "https://raw.githubusercontent.com/ParabolInc/"
facts:
  - topic: "Limites de l’offre gratuite"
    claim: "Starter : « Free, for up to 2 teams », « Up to 10 Meetings per Month », « Unlimited Users », « 30 Days of Meeting History »."
    source: "https://www.parabol.co/pricing/"
    read: 2026-12-11
    ahead: us
    column: rounds
    ours: "Aucune limite de salles, de séances ou de tours, et aucune limite au nombre de jours où une salle est conservée."
  - topic: "Prix de l’offre payante"
    claim: "Team : « $8 per active user per month »."
    source: "https://www.parabol.co/pricing/"
    read: 2026-12-09
    ahead: us
    ours: "Gratuit. Il n’y a pas d’offre payante."
  - topic: "Intégrations"
    claim: "« All features available on the free plan, including integrations. » « Search for stories or issues from Jira, GitHub and GitLab », et « Estimates automatically sync back to the backlog tool they were pulled from », vers le champ de Jira ou le commentaire ou le label de GitHub ou GitLab que vous choisissez."
    source: "https://www.parabol.co/agile/sprint-poker/"
    read: 2026-12-11
    ahead: them
    column: ahead
    ours: "Aucune intégration avec un outil de suivi au lancement. La file de sujets accepte une liste collée ou un export CSV."
  - topic: "Échelles"
    claim: "Échelles intégrées pour « the Fibonacci sequence, 5 fingers and t-shirt sizes », toutes avec une carte Question et une carte Pass, des échelles personnalisées et des formats à plusieurs dimensions comme WSJF."
    source: "https://www.parabol.co/agile/sprint-poker/"
    read: 2026-12-09
    ahead: them
    ours: "Fibonacci, Fibonacci modifié, tailles de T-shirt, puissances de deux et valeurs personnalisées, avec « ? » pour s’abstenir."
  - topic: "Récapitulatif de séance"
    claim: "« An automated summary of your meeting when it’s over, including each story, the final estimate for that story, the total story points estimated and the team’s velocity », partagé ou exporté « as a CSV »."
    source: "https://www.parabol.co/agile/sprint-poker/"
    read: 2026-12-09
    ahead: even
    ours: "Le récapitulatif liste chaque sujet avec sa valeur finale, son écart, ses tours et sa durée. Il se copie en Markdown et s’exporte en CSV."
  - topic: "Au-delà de l’estimation"
    claim: "Les offres listent des récapitulatifs de rétrospective, des bilans « Team Health » et des récapitulatifs de réunion par IA, à côté de Sprint Poker."
    source: "https://www.parabol.co/pricing/"
    read: 2026-12-09
    ahead: them
    ours: "L’estimation seulement. Aucun tableau de rétrospective n’est prévu."
  - topic: "Licence"
    claim: "« Business Source License 1.1 », qui « is not an Open Source license » ; chaque version passe sous « GNU Affero General Public License, Version 3.0 » quatre ans après sa publication. « Additional Use Grant: None »."
    source: "https://raw.githubusercontent.com/ParabolInc/parabol/master/LICENSE"
    read: 2026-12-09
    ahead: us
    ours: "AGPL-3.0."
  - topic: "Comment Parabol se décrit"
    claim: "Le tableau des offres indique « Open Source & Fully Auditable Code » dans la rubrique Security."
    source: "https://www.parabol.co/pricing/"
    read: 2026-12-09
    ahead: even
    ours: "AGPL-3.0, avec un dépôt public."
  - topic: "Inscription"
    claim: "Les boutons « Try Sprint Poker for Free » et « Get Parabol for Free » mènent à sa page de création de compte."
    source: "https://www.parabol.co/agile/sprint-poker/"
    read: 2026-12-11
    ahead: us
    column: account
    ours: "Il n’existe aucun compte."
  - topic: "Publicité"
    claim: "Une visite le 2026-12-21 n’a trouvé aucune publicité sur son site ni sur sa page de connexion. Ses traceurs (Google Tag Manager, Google Analytics, DoubleClick) diffusent ses propres publicités sur d’autres sites, comme le dit sa politique de confidentialité. Une réunion demande un compte et n’a pas été ouverte."
    source: "https://www.parabol.co/privacy/"
    read: 2026-12-21
    ahead: even
    column: ads
    ours: "Aucune publicité."
  - topic: "Cookies et suivi"
    claim: "« Do we use 'cookies'? Yes. » « We do allow third-party behavioral tracking. »"
    source: "https://www.parabol.co/privacy/"
    read: 2026-12-11
    ahead: us
    column: cookies
    ours: "Nous ne posons aucun cookie et aucun traceur tiers ne tourne."
  - topic: "Joueurs avec l’offre gratuite"
    claim: "« Unlimited Users ». La page compte les utilisateurs d’une équipe, pas les personnes présentes à une réunion."
    source: "https://www.parabol.co/pricing/"
    read: 2026-12-11
    ahead: even
    column: seats
    ours: "30 joueurs par salle."
questions:
  - question: "Parabol Sprint Poker est-il gratuit ?"
    answer: "Son offre Starter est gratuite pour 2 équipes au plus, avec 10 réunions par mois et 30 jours d’historique, d’après la lecture du 2026-12-09. Team coûte 8 $ par utilisateur actif et par mois."
  - question: "Parabol est-il open source ?"
    answer: "Son dépôt est sous Business Source License 1.1, que le fichier qualifie de licence non open source. Chaque version passe sous AGPL-3.0 quatre ans après sa publication."
---

## Ce que Parabol fait mieux

C’est une suite. Sprint Poker récupère les stories de Jira, GitHub et GitLab avec l’offre gratuite et écrit l’estimation dans le ticket. Il ajoute une deuxième dimension à une échelle, pour qu’une équipe note la valeur et l’effort pour le WSJF. Il anime aussi des rétrospectives et des bilans de santé d’équipe. Free Planning Poker ne fait que l’estimation, et rien de tout cela au lancement.

## Ce que Free Planning Poker fait mieux

C’est une salle et rien d’autre. L’offre gratuite de Parabol s’arrête à 2 équipes, 10 réunions par mois et 30 jours d’historique, et le palier suivant coûte 8 $ par utilisateur actif et par mois. Ici, aucune offre ne se dépasse. La licence de Parabol est la Business Source 1.1, que son propre fichier ne qualifie pas d’open source tant que chaque version n’est pas passée sous AGPL-3.0, quatre ans plus tard ; la nôtre est AGPL-3.0 dès maintenant. Free Planning Poker n’a aucun compte à créer.

## Lequel choisir

Prenez Parabol si les estimations doivent arriver dans Jira, GitHub ou GitLab, ou si l’équipe veut des rétrospectives dans le même outil. Prenez Free Planning Poker pour une estimation rapide, sans configuration et sans rien à compter.
