---
title: "Story points ou heures : comment estimer en équipe ?"
description: "Dimensionnez le backlog en story points, annoncez dates fermes et travail facturable en heures, sans taux de conversion fixe. Pourquoi, et que faire à la place."
published: 2026-12-09
figure: result
updated: 2026-12-16
questions:
  - question: "Peut-on convertir des story points en heures ?"
    answer: "Pas à un taux fixe. Mountain Goat Software juge mauvaise l’idée d’assimiler un point à un nombre d’heures, car l’estimation dépend alors de la personne qui fait le travail. Pour obtenir une date, divisez les points restants par les points que l’équipe termine par sprint."
  - question: "Scrum impose-t-il les story points ?"
    answer: "Non. Le Scrum Guide de 2020 ne les mentionne pas. Il dit que les développeurs qui feront le travail sont responsables du dimensionnement et laisse le choix de l’unité à l’équipe."
  - question: "Deux équipes peuvent-elles comparer leur vélocité ?"
    answer: "Non. Chaque équipe calibre sa propre échelle, donc le 5 d’une équipe n’est pas celui d’une autre. La vélocité d’une équipe ne dit quelque chose que de cette équipe."
  - question: "La salle permet-elle d’estimer en heures ?"
    answer: "Oui. Définissez un jeu personnalisé avec les valeurs en heures que votre équipe utilise. Chaque carte est un nombre, ou un nom court avec son nombre, comme 1d=8."
---

Votre équipe doit-elle estimer en story points ou en heures ? Dimensionnez le backlog et planifiez les sprints en story points. Utilisez les heures quand de l’argent ou une date dépendent de la réponse : un ticket facturable, un devis au forfait, un lancement. Ne convertissez pas l’un en l’autre à un taux fixe.

## La différence

| | Story points | Heures |
|-|-|-|
| La question | Quelle est la taille de ceci à côté de cela ? | Combien de temps cela prendra-t-il ? |
| Dépend de | L’échelle partagée par l’équipe | La personne qui fait le travail |
| Réunions et interruptions | Absorbées dans la vélocité avec le temps | Souvent oubliées |
| Convient à | La planification de sprint et l’ordre du backlog | Échéances fixes, budgets, travail facturable |

Le tableau suit la [comparaison d’Atlassian](https://www.atlassian.com/agile/project-management/estimation).

## Un story point est un effort, pas une horloge

Mountain Goat Software définit les story points comme une unité de l’effort total nécessaire pour réaliser entièrement un élément du backlog. Trois choses entrent dans cet effort : le volume de travail, sa complexité et le risque ou l’incertitude qu’il contient ([Mountain Goat Software](https://www.mountaingoatsoftware.com/blog/what-are-story-points)).

Les points ne sont pas coupés du temps. La même page dit que l’effort est une question de temps, de durée nécessaire pour terminer quelque chose. Ce qu’un point n’est pas, c’est un nombre d’heures *fixe*. Seuls les rapports comptent : une story à 2 demande deux fois l’effort d’une story à 1, quelle que soit la personne qui la prend.

C’est ce qui fait marcher la conversation. Une personne expérimentée et une nouvelle recrue peuvent discuter sans fin du nombre d’heures qu’une tâche demande, car elles n’y mettent pas le même temps. Elles peuvent quand même convenir qu’elle est environ deux fois plus grosse que le formulaire de connexion qu’elles connaissent toutes les deux.

## Pourquoi un taux de conversion la casse

« Un point vaut huit heures » a l’air d’une commodité sans conséquence. Mountain Goat Software y voit une erreur : pour un développeur rapide, un point peut représenter 2 heures, pour un débutant 8, et pour l’équipe entière 3,2 ([Mountain Goat Software](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)). Dès qu’un point vaut un nombre d’heures, l’estimation dépend de nouveau de la personne qui fait le travail, et les points ne sont plus que des heures avec un arrondi en plus.

Cela invite aussi à des calculs que les nombres ne supportent pas. Un manager additionne les points, multiplie par le taux et inscrit une date dans un plan. La relation entre points et heures est une dispersion de valeurs, pas un facteur unique.

## Scrum n’exige ni l’un ni l’autre

Le [Scrum Guide](https://scrumguides.org/scrum-guide.html) ne mentionne pas les story points. Il dit que les développeurs qui feront le travail sont responsables du dimensionnement. Il décrit aussi le découpage des éléments choisis en tâches d’un jour ou moins pendant la planification de sprint. C’est une façon de planifier le travail, pas une règle sur l’unité d’estimation du backlog.

## Quand les heures sont la meilleure unité

- **Quelqu’un paie à l’heure.** Un client facturé au temps veut du temps.
- **La date est fixe.** Atlassian cite les budgets, les contrats clients et les lancements à date fixe comme des cas qui demandent en général des estimations en temps, à un autre niveau que le dimensionnement sprint après sprint ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).
- **Une seule personne fait le travail.** Une estimation en points sert à faire le pont entre des vitesses différentes. Avec un seul développeur, il n’y a rien à relier.

Si presque chaque élément prend moins d’un jour, sautez l’estimation et comptez les éléments terminés par semaine.

## Tirer une date des points

Les heures sont tentantes parce qu’elles ressemblent à une date. Les points vous en donnent une grâce à la vélocité, les points qu’une équipe termine en un sprint.

Supposons qu’il reste 120 points et que les trois derniers sprints en aient terminé 28, 34 et 31. La moyenne est de 31, soit environ quatre sprints. La réponse honnête est une fourchette : 3,5 sprints au meilleur rythme et 4,3 au pire, donc « quatre à cinq ». Les réunions et les interruptions sont déjà dans ce chiffre, puisque la vélocité est ce qui a été terminé malgré elles.

Cela ne fonctionne que pour une équipe à l’échelle stable. Changez les personnes ou les stories de référence, et mesurez de nouveau la vélocité avant d’annoncer une date.

## L’objection à entendre

Ron Jeffries écrit qu’il a peut-être inventé les story points et que, si c’est le cas, il le regrette aujourd’hui. En XP, les équipes estimaient d’abord les stories en temps, puis en « jours idéaux » qui prenaient environ trois jours réels chacun, puis ont appelé ces jours des points. Il déplore leur mauvais usage : prédire « quand nous aurons fini » avec eux est au mieux peu fiable, et comparer des équipes par la vélocité est nuisible. Son conseil est d’abandonner les estimations qui n’apportent rien à l’équipe ([Ron Jeffries](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)).

Prenez-le comme test. Si votre équipe peut citer une décision qu’une valeur en points a changée, gardez les points. Sinon, l’unité n’est pas votre problème.

## Passer des heures aux points

1. Choisissez deux ou trois stories terminées dont tout le monde se souvient. Appelez la petite un 2 et la grande un 8.
2. Estimez les nouvelles stories par rapport à elles, pas par rapport à une horloge. « Plus grosse que le formulaire de connexion ? » est la question.
3. Ne publiez pas de tableau de conversion. On s’en servira.
4. Observez la vélocité sur quelques sprints avant de promettre quoi que ce soit.
5. Laissez les heures là où elles sont dues : contrats, facturation, plan de lancement.

## Dans Free Planning Poker

Le jeu par défaut de la salle est Fibonacci, avec à côté Fibonacci modifiée, les tailles de T-shirt et les puissances de deux. Si votre équipe estime en heures, définissez un jeu personnalisé, par exemple `1 2 4 8 16 24 40`. Un jeu personnalisé contient jusqu’à 20 cartes, chacune un nombre ou un nom court avec son nombre.

Chaque carte a un nombre derrière elle, et la salle mesure la distance entre deux votes en positions dans le jeu, pas en nombres. Le consensus et le quasi-consensus fonctionnent de la même façon que les cartes indiquent des heures, des points ou des tailles.

La salle ne calcule pas de vélocité et ne convertit pas d’unités. À la fin, le récapitulatif liste chaque sujet avec sa valeur finale, à copier en Markdown ou à exporter en CSV pour la reporter dans votre outil de suivi.

## Sources

Lu le 2026-12-09.

- [Atlassian : estimation et story points](https://www.atlassian.com/agile/project-management/estimation)
- [Mountain Goat Software : que sont les story points ?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [Mountain Goat Software : n’assimilez pas les story points à des heures](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Ron Jeffries : retour sur les story points](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
