---
title: "Story points en jours-homme : faut-il convertir ?"
heading: "Story points ou jours-homme : que choisir ?"
description: "Pourquoi un taux fixe entre story points, heures ou jours-homme casse l’estimation, et comment tirer une date de la vélocité."
published: 2026-12-09
figure: result
updated: 2026-12-22
draft: false
questions:
  - question: "Peut-on convertir les story points en heures ?"
    answer: "Pas avec un taux fixe, car l’estimation dépend alors de qui fait le travail. Pour obtenir une date, divisez les points restants par les points que l’équipe termine par sprint."
  - question: "Scrum exige-t-il des story points ?"
    answer: "Non. Le Guide Scrum de 2020 ne les mentionne pas. Il dit que les développeurs qui feront le travail sont responsables du dimensionnement, et laisse l’unité à l’équipe."
  - question: "Deux équipes peuvent-elles comparer leur vélocité ?"
    answer: "Non. Chaque équipe étalonne sa propre échelle : un 5 dans une équipe n’est pas un 5 dans une autre. La vélocité d’une équipe ne renseigne que sur cette équipe."
  - question: "Peut-on estimer en heures dans la salle ?"
    answer: "Oui. Créez un jeu de cartes personnalisé avec les valeurs en heures de votre équipe. Chaque carte est un nombre, ou un nom court avec son nombre, comme 1d=8."
---

[Story points](/glossary/story-points) ou heures ? Dimensionnez le backlog en story points. Utilisez les heures pour une tâche qu’une personne terminera cette semaine, et partout où de l’argent ou une date fixe dépend de la réponse. Ne convertissez jamais l’un en l’autre avec un taux fixe.

## La différence

| | Story points | Heures |
|-|-|-|
| La question | Quelle est la taille de ceci par rapport à cela ? | Combien de temps cela prendra-t-il ? |
| Dépend de | L’échelle partagée de l’équipe | La personne qui fait le travail |
| Interruptions | Absorbées avec le temps par la [vélocité](/glossary/velocity) | Souvent oubliées |
| Convient à | La [planification du sprint](/glossary/sprint-planning) et l’ordre du backlog | Échéances, budgets, travail facturé |

Le tableau suit la [comparaison d’Atlassian](https://www.atlassian.com/agile/project-management/estimation).

## Les points sont une taille que l’équipe partage

Un story point représente l’effort pour terminer un élément du backlog : la quantité de travail, sa complexité et le risque qu’il porte ([Mountain Goat Software](https://www.mountaingoatsoftware.com/blog/what-are-story-points)). L’effort prend tout de même du temps. En revanche, un point n’est pas un nombre d’heures fixe. Seuls les rapports comptent : un 2 représente deux fois l’effort d’un 1, quelle que soit la personne qui le prend.

Prenez deux développeurs fictifs qui dimensionnent trois stories. Le dernier arrivé a besoin de plus d’heures pour chacune.

| Story | Ana, heures | Ben, heures | Équipe, points |
|-|-|-|-|
| Formulaire de connexion | 4 | 10 | 1 |
| Réinitialisation du mot de passe | 8 | 20 | 2 |
| Authentification unique | 20 | 50 | 5 |

Leurs heures ne concordent jamais. Leur classement, si : la réinitialisation vaut deux fois le formulaire de connexion, et l’authentification unique cinq fois. C’est sur ce classement qu’une équipe peut voter.

Les points ne sont pas plus précis. Dans une expérience de 2022, 102 développeurs professionnels ont été répartis au hasard pour estimer les mêmes tâches en points ou en heures de travail. Les points étaient moins précis et plus longs à produire ([Jørgensen et Escott](https://dl.acm.org/doi/abs/10.1016/j.infsof.2021.106782)). Leur intérêt : permettre à l’équipe de s’accorder sur une même taille.

## Les heures ont leur place dans une story

Une fois la story dimensionnée, la personne qui la prend peut la découper en tâches et les planifier en heures pour la semaine. Ce plan vérifie que la story tient dans le sprint. Personne n’en fait la somme pour obtenir un total par story, ni ne le convertit en points. Si les tâches font deux semaines, la story est trop grosse.

## Pourquoi un taux de conversion fausse tout

« Un point, c’est huit heures » semble pratique et sans conséquence. Pour un développeur rapide, un point peut valoir 2 heures, pour un junior 8 ([Don't equate story points to hours](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)). Un taux fixe fait de nouveau dépendre l’estimation de la personne qui fait le travail, et un responsable le multipliera jusqu’à obtenir une date.

## Les dates viennent de votre historique

Les points deviennent une date grâce à la vélocité, c’est-à-dire les points qu’une équipe termine en un sprint. Divisez ce qui reste par le total de points de votre meilleur puis de votre moins bon sprint récent, et annoncez les deux résultats. Dans un exemple inventé, il reste 120 points et les sprints ont livré de 17 à 23 points : la réponse est de six à huit sprints. Les réunions et les interruptions sont déjà dans ce chiffre.

La prévision repose sur votre historique, pas sur l’unité. Une étude de 55 projets a montré que compter les stories prévoyait à peu près aussi bien qu’additionner des points, avec une large incertitude dans les deux cas ([Little et Verhoef](https://toddlittleweb.com/Papers/Estimates%20or%20NoEstimates%20HICSS%202016-06-15.pdf)). Si les personnes ou les stories de référence changent, mesurez à nouveau.

## Quand utiliser les heures

- **Quelqu’un paie à l’heure.** Un client facturé au temps veut du temps.
- **La date est fixe.** Budgets, contrats clients et lancements à date fixe demandent généralement des estimations en temps, à un autre niveau que le dimensionnement du sprint ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).
- **Une seule personne fait le travail.** Les points servent à relier des vitesses différentes, et il n’y a rien à relier.

Si presque chaque story prend moins d’un jour, sautez l’estimation et comptez ce que vous terminez par semaine. Scrum ne demande pas de points non plus : le [Guide Scrum](https://scrumguides.org/scrum-guide.html) laisse l’unité aux développeurs qui font le travail.

## Passer des heures aux points

1. Choisissez deux ou trois stories terminées dont tout le monde se souvient. Donnez 2 à la petite et 8 à la grande.
2. Estimez les nouvelles stories par rapport à elles, pas par rapport à une horloge.
3. Ne publiez pas de table de conversion. Les gens s’en serviront.
4. Mesurez la vélocité sur quelques sprints avant de promettre quoi que ce soit avec elle.

Ron Jeffries, qui a peut-être inventé les story points, conseille d’abandonner les estimations qui n’apportent rien à l’équipe ([Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)). Prenez cela comme test : citez une décision qui a changé à cause d’une valeur en points. Si vous n’y arrivez pas, l’unité n’est pas votre problème.

## Dans la salle

Fibonacci est le jeu par défaut. Une équipe qui estime en heures peut créer le sien, par exemple `1 2 4 8 16 24 40`, jusqu’à 20 cartes. La salle ne calcule pas de vélocité et ne convertit pas d’unités. Son récapitulatif liste chaque sujet avec sa valeur finale, à copier en Markdown ou à exporter en CSV.

## Sources

Lues le 2026-12-22.

- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [Mountain Goat Software: Don't equate story points to hours](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)
- [Jørgensen and Escott: Relative estimates of software development effort (2022)](https://dl.acm.org/doi/abs/10.1016/j.infsof.2021.106782)
- [Little and Verhoef: To estimate or #NoEstimates (HICSS 2016)](https://toddlittleweb.com/Papers/Estimates%20or%20NoEstimates%20HICSS%202016-06-15.pdf)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
