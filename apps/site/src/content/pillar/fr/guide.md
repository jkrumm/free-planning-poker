---
title: "Poker planning Scrum : le guide complet"
heading: "Poker planning : déroulé d’un tour et animation"
description: "Étapes d’un tour de poker planning, cartes, story points, sens d’un grand écart, travail à distance et erreurs fréquentes."
published: 2026-11-22
updated: 2026-12-22
questions:
  - question: "Qu’est-ce que le planning poker ?"
    answer: "Une façon pour une équipe d’estimer un travail ensemble. Chacun choisit une carte en secret, toutes les cartes se retournent au même instant, et les personnes qui ont posé la carte la plus basse et la plus haute s’expliquent avant de revoter."
  - question: "Pourquoi les cartes suivent-elles la suite de Fibonacci ?"
    answer: "Les écarts grandissent avec la taille du travail, comme l’incertitude. Personne n’a à choisir entre 6 et 7."
  - question: "Que faire quand les votes sont très éloignés ?"
    answer: "Demandez aux personnes qui ont posé la carte la plus basse et la plus haute de s’expliquer, puis revotez. Après trois tours, clarifiez la story ou découpez-la."
  - question: "Quand une story est-elle trop grosse pour être estimée ?"
    answer: "Quand personne ne sait dire à quoi ressemble le travail terminé, ou quand elle ne tient pas dans un sprint. Découpez-la et estimez les morceaux."
  - question: "Faut-il un compte pour estimer ?"
    answer: "Pas avec Free Planning Poker. Ouvrez une salle et partagez le lien. Il n’y a pas non plus de bandeau de cookies."
---

## Essayez un tour

Le planning poker, aussi appelé scrum poker, permet à une équipe d’estimer un travail ensemble. La story sur cette table est « Paiement : payer avec une carte enregistrée ». Mara, Pål et Friederike-Charlotte, qu’on appelle Friederike, ont déjà posé une carte. Choisissez la vôtre.

<!-- stage:try -->

Dans nos salles, la moitié des tours arrive à la révélation en moins de {{median}} secondes.

## Comment se déroule un tour

Voici la même story avec l’équipe au complet, à sept.

### Une story sur la table

Le product owner lit la story à voix haute et dit pourquoi les clients la veulent. L’équipe pose des questions jusqu’à ce que tout le monde sache ce que « terminé » veut dire.

### Chacun choisit en secret

Sept personnes estiment, parce que ce sont elles [qui feront le travail](https://scrumguides.org/scrum-guide.html). Chacune pose une carte face cachée et garde le nombre pour elle.

### Toutes les cartes se retournent ensemble

3, 5, 5, 5, 8, 8 et 13. Six personnes voient un travail ordinaire. Pål voit quelque chose de bien plus gros.

### La plus basse et la plus haute s’expliquent

Pål pense que l’équipe doit stocker elle-même les numéros de carte. Friederike sait que le prestataire de paiement s’en charge. Le product owner le confirme.

### L’équipe revote

Les sept choisissent maintenant un 5. Quelqu’un le note et lit la story suivante.

<!-- stage:round -->

[Un à trois votes](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker) suffisent généralement pour une story.

## Pourquoi les cartes restent cachées

Imaginez que Mara ait dit « c’est un cinq » avant que quiconque ait choisi. Passez à ce tour-là et regardez les cartes.

Friederike monte alors à 5 et Pål descend à 8. L’équipe semble presque d’accord, et personne ne demande qui stocke les numéros de carte.

<!-- stage:hidden -->

Cet effet s’appelle l’ancrage. Lors d’une expérience de 1974, on a fait tourner une roue de la fortune devant des personnes, qui ont ensuite estimé la part des pays africains parmi les membres des Nations unies. [Le nombre de la roue a influencé leurs réponses](https://stanford.edu/~jlmcc/Presentations/tversky_kahneman_1974.pdf), alors qu’il n’avait rien à voir avec la question.

<!-- stage:wheel -->

Avec Free Planning Poker, votre carte reste sur le serveur jusqu’à la révélation : aucun autre navigateur ne peut la montrer plus tôt.

## Ce que dit un écart

L’écart est la distance entre la carte la plus basse et la plus haute. Trois formes reviennent sans cesse.

### Cartes proches

**Notez-en une.** Tout le monde voit à peu près le même travail. Mettez-vous d’accord sur l’une des deux cartes et passez à la story suivante.

### Une carte à part

**Laissez cette personne s’expliquer.** Elle sait quelque chose qui a échappé aux autres, ou l’inverse. Puis revotez.

### Deux camps

**Demandez ce que chaque côté a compté.** L’équipe estime deux stories différentes. Précisez laquelle est visée, ou découpez.

<!-- stage:shapes -->

La moyenne cache tout cela. Entre un 5 et un 13, un 8 paraît équitable, et [personne n’apprend pourquoi les deux étaient éloignés](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker).

L’accord complet est rare, et plus rare dans une grande équipe. Nous l’avons mesuré sur {{rounds}} tours dans nos salles.

<!-- stage:agreement -->

Avec sept à neuf votants, comme dans l’équipe ci-dessus, tout le monde a choisi la même carte dans {{agree-7}} des tours.

## Quelles cartes utiliser

Commencez avec Fibonacci ({{deck-fibonacci}}), le jeu par défaut dans nos salles, sauf si votre équipe a déjà une échelle qu’elle aime. Les nombres s’éloignent à mesure que le travail grossit, car [un 2 et un 3 sont faciles à distinguer, un 20 et un 21 non](https://www.atlassian.com/agile/project-management/estimation).

<!-- stage:cards -->

### Fibonacci modifiée

Des valeurs plus rondes vers le haut, pour les séances sur de grands sujets encore à l’état d’ébauche.

{{deck-modified-fibonacci}}

### Puissances de deux

Chaque carte vaut le double de la précédente.

{{deck-powers-of-two}}

### Tailles de T-shirt

Aucun nombre. Utile pour un premier passage sur un long backlog.

{{deck-t-shirt}}

<!-- stage:decks -->

Chaque jeu a aussi un ? pour « je ne sais pas encore » et une tasse de café pour une pause.

## Points, heures, dates

Un story point indique la taille d’une story par rapport à une autre. Il couvre [la quantité de travail, sa complexité et la part d’inconnu](https://www.mountaingoatsoftware.com/blog/what-are-story-points). Une nouvelle collègue mettra plus de temps que Mara pour le paiement par carte enregistrée, et toutes deux peuvent dire que cette story est plus grosse qu’un formulaire de connexion.

Ce tableau est un point de départ. Remplacez chaque ligne par une story que votre équipe a terminée.

| Story points | Ce que cela veut souvent dire |
|-|-|
| 1 | Déjà fait souvent, à un seul endroit |
| 2 | Routine, avec quelques endroits de plus à toucher |
| 3 | Des étapes claires qui demandent du soin |
| 5 | Il reste à trouver comment construire une partie |
| 8 | Un gros morceau avec un vrai risque |
| 13 | Si gros ou si flou qu’il faudrait essayer de le découper |
| 21 | Trop gros pour un sprint : découpez d’abord |

<!-- stage:points -->

On vous demandera une date. Additionnez les points restants et divisez-les par ce que l’équipe a terminé lors de ses derniers sprints. Le sprint le plus faible et le sprint le plus fort donnent une fourchette.

Les contrats et les dates de lancement fixes [réclament encore des heures](https://www.atlassian.com/agile/project-management/estimation). Un nombre fixe d’heures par point n’aide pas : [les points cessent d’être une comparaison](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker).

<!-- stage:dates -->

Donnez la fourchette comme réponse et mettez-la à jour après chaque sprint.

## Quand ça dérape

Huit phrases entendues en réunion d’estimation, et que faire quand vous en entendez une.

| Ce que vous entendez | Que faire |
|-|-|
| « C’est un cinq, non ? » | D’abord les cartes. Les nombres se disent après la révélation. |
| « Faisons simplement la moyenne. » | Écoutez la carte la plus basse et la plus haute, puis revotez. |
| « Bon, je mets 8 aussi. » | Arrêtez de voter. Notez la question ouverte et mettez la story de côté. |
| « Je n’ai aucune idée de ce que c’est. » | Laissez-la de côté aujourd’hui. Le product owner la clarifie d’abord. |
| « Ça ne peut pas être un trois ? » | Le product owner décide ce qui est construit. Ceux qui le construisent décident de sa taille. |
| « Alors, un 5, ça fait combien d’heures ? » | Citez une story terminée qui valait 5. |
| « L’autre équipe fait 40 points. » | Chaque équipe a son échelle. Comparez la vôtre à vos derniers sprints. |
| « Il nous faut un nombre sur chaque ticket. » | Estimez ce qui servira à planifier et laissez le reste de côté. |

<!-- stage:phrases -->

Si vous entendez la même phrase chaque semaine, abordez-la en rétrospective.

## Votre première séance

Cinq stories et une demi-heure suffisent pour commencer. Copiez cette fiche dans l’invitation.

**Avant**

- Choisir cinq stories qui pourraient bientôt démarrer
- Les envoyer à l’équipe un jour avant
- Convenir d’une story terminée qui valait 3
- Ouvrir une salle et partager le lien

**Pour chaque story**

- La lire et répondre aux questions
- Chacun choisit une carte sans dire de nombre
- Retourner toutes les cartes ensemble
- La plus basse et la plus haute s’expliquent
- Revoter et noter le nombre

**Quand vous bloquez**

- Trois votes et toujours divisés : mettre la story de côté
- Deux camps : découper la story
- Un point d’interrogation : demander au product owner
- Temps écoulé : on arrête, le reste peut attendre

<!-- stage:sheet -->

### En visio

Gardez un canal vocal ouvert : les cartes montrent que vous n’êtes pas d’accord, et les gens disent pourquoi. Sollicitez nommément les collègues discrets.

### Plus de dix personnes

Le Scrum Guide décrit une équipe de [10 personnes au plus en général](https://scrumguides.org/scrum-guide.html) : demandez-vous si deux équipes pourraient estimer séparément. Sinon, ceux qui font le travail votent et les autres regardent. Une salle accueille jusqu’à 30 joueurs.

<!-- stage:notes -->

## Contexte

### D’où ça vient

- **2002 :** James Grenning assiste à une réunion de planification à American Fork, dans l’Utah. Deux personnes expérimentées débattent, les autres somnolent, et [il distribue des fiches](https://wingman-sw.com/articles/planning-poker). [Son article](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf) décrit le jeu.
- **2005 :** Mike Cohn publie [Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning), avec un chapitre sur les story points.
- **2008 :** Des chercheurs testent le planning poker sur un vrai projet logiciel.
- **Depuis :** Ron Jeffries écrit qu’il [a peut-être inventé les story points, et qu’il le regrette](https://ronjeffries.com/articles/019-01ff/story-points/Index.html).

### Est-ce que ça marche ?

Dans [l’étude de 2008](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058), la moitié des tâches d’un projet a été estimée au planning poker. Les nombres convenus par l’équipe étaient plus justes que la moyenne des estimations individuelles des mêmes personnes. Des experts qui estimaient seuls d’autres tâches faisaient à peu près aussi bien.

### Sources

Lues le 2026-12-22.

- [James Grenning: Planning Poker, how it started](https://wingman-sw.com/articles/planning-poker)
- [James Grenning: Planning Poker, the 2002 paper](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mike Cohn: Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning)
- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Tversky and Kahneman: Judgment under Uncertainty (1974)](https://stanford.edu/~jlmcc/Presentations/tversky_kahneman_1974.pdf)
- [Moløkken-Østvold, Haugen and Benestad: Using planning poker for combining expert estimates (2008)](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
