---
title: "Que faire quand l’équipe n’est jamais d’accord sur une estimation ?"
description: "Une story bloquée, c’est normal. Une équipe bloquée sur la plupart a un autre problème. Comment sortir du premier cas et trouver la cause du second."
published: 2026-12-09
figure: split
updated: 2026-12-16
questions:
  - question: "Faut-il s’accorder sur un seul nombre ?"
    answer: "Non. L’Agile Alliance avertit qu’imposer le consensus peut effacer l’information portée par un grand écart. L’équipe a besoin d’une valeur avec laquelle elle peut vivre pour la décision en cours, ou d’une question ouverte à résoudre d’abord."
  - question: "Faut-il faire la moyenne des votes ?"
    answer: "Plutôt pas. Mountain Goat Software conseille un nouveau tour puis de demander qui peut soutenir un nombre proposé. Si une équipe tient à un calcul, le site recommande la médiane plutôt que la moyenne."
  - question: "Que faire d’un élément sur lequel personne n’est d’accord ?"
    answer: "Mettez-le de côté avec la question ouverte notée, découpez-le ou demandez au product owner de trancher ce qui est dans le périmètre. L’article de James Grenning permet aussi de prendre l’estimation basse."
  - question: "Pourquoi sommes-nous en désaccord sur presque tous les éléments ?"
    answer: "En général parce que l’équipe compare avec des choses différentes : pas de stories de référence communes, pas de définition du terminé commune, ou des éléments arrivant non préparés."
---

Que faire quand une équipe n’est jamais d’accord sur une estimation ? Vérifiez d’abord si c’est un élément ou la plupart. Un élément bloqué a une sortie courte : un nouveau tour, une valeur que chacun peut soutenir, ou le mettre de côté. Un désaccord sur la plupart des éléments est rarement un problème de vote. En général, l’équipe mesure avec des repères différents, et davantage de tours n’y changeront rien.

## Est-ce vraiment un désaccord ?

Je ne compte pas un 5 à côté d’un 8 comme un conflit. Les cartes sont voisines sur l’échelle : choisissez-en une et avancez. Un 3 à côté d’un 13 mérite discussion, car deux personnes se représentent un travail différent.

Si votre rétrospective dit « on n’est jamais d’accord », comptez d’abord. Sur les deux dernières séances, combien d’éléments ont fini à plus d’une carte d’écart après le deuxième vote ? En gros, deux sur vingt désignent deux tickets flous, et douze sur vingt un schéma.

## Un élément bloqué

**Laissez parler les extrêmes.** Les votes le plus bas et le plus haut s’expriment d’abord. La carte haute cache souvent un risque, la basse un raccourci. N’argumentez pas pour imposer un nombre : demandez ce que ces personnes ont vu.

**Nommez l’hypothèse.** Deux questions fonctionnent bien : que faudrait-il qu’il soit vrai pour que ce soit un 3, et pour que ce soit un 13 ? Mountain Goat Software propose exactement cela ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)). Les réponses sont en général des faits que quelqu’un peut vérifier.

**Votez encore une fois.** Que ce soit le deuxième ou le troisième vote sur l’élément, et le dernier. Si les cartes diffèrent toujours, proposez une valeur et demandez si chacun peut la soutenir. Soutenir est plus faible qu’approuver : cela signifie que les inquiétudes ont été entendues et que le nombre suffit pour la décision. Mountain Goat Software préfère cela à la moyenne, et indique que lorsqu’une équipe tient à une formule, la médiane vaut mieux que la moyenne ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/dont-average-during-planning-poker)).

**Ou mettez-le de côté.** L’article original de Grenning est détendu là-dessus : sans consensus, pas d’inquiétude, c’est une story parmi d’autres. Reportez-la, découpez-la ou prenez l’estimation basse ([Grenning](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)). J’écarterais cette troisième option pour tout ce qui a une échéance. Un élément mis de côté avec une question écrite est honnête. Un nombre auquel personne ne croit finit dans un plan.

Demandez aussi si la réponse compte. Si le product owner ordonnerait le backlog de la même façon pour un 5 ou un 8, arrêtez de discuter.

## Un désaccord sur la plupart des éléments

Trouvez la ligne qui ressemble à votre dernière séance.

| Ce que vous voyez | Cause probable | Remède |
|-|-|-|
| Les nombres de chacun sont systématiquement hauts ou bas | Pas de stories de référence communes | Prendre deux éléments terminés et leur donner des valeurs fixes |
| « Terminé » ne veut pas dire la même chose | Pas de définition du terminé commune | L’écrire et estimer par rapport à elle |
| Les questions prennent l’essentiel de la réunion | Des éléments arrivent non préparés | Affiner avant d’estimer |
| Les spécialistes votent à l’écart | Chacun n’estime que sa partie | Estimer l’élément entier, tout le travail compris |
| Des débats sur les heures | Les uns pensent en temps, les autres en points | Choisir une unité |

**Stories de référence.** Prenez un petit élément terminé dont tout le monde se souvient et appelez-le 2, pas 1, pour laisser de la place en dessous. Prenez-en un nettement plus gros et appelez-le 5 ou 8. Gardez les deux visibles pendant le vote. Mountain Goat Software recommande deux ou trois repères de ce genre, choisis parmi le travail terminé et revus quand les estimations commencent à dériver ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/story-point-baselines)). La question passe alors de « quelle est sa taille ? » à « ressemble-t-il plus au 2 ou au 8 ? », ce qui est plus facile.

**Une définition du terminé.** Une personne inclut les tests, la revue et le déploiement. Une autre, le code seul. Chacune a raison sur son propre nombre. Le Scrum Guide appelle la Definition of Done la compréhension commune de ce que comprend un travail achevé, et exige que chaque équipe en ait une ([Scrum Guide](https://scrumguides.org/scrum-guide.html)). Écrivez-la sur un écran et désignez-la.

**L’affinage.** L’estimation est un mauvais moment pour découvrir que personne ne sait ce que demande l’élément. Le même guide décrit l’affinage comme le découpage des éléments et l’ajout de détails, et dit que les développeurs qui font le travail sont responsables de leur dimensionnement.

**L’élément entier.** Le 8 d’un testeur et le 2 d’un développeur peuvent décrire le même ticket. L’estimation porte sur l’élément, pas sur la part d’un rôle : les tests comptent donc aussi pour ceux qui ne les feront pas.

**L’unité.** Si la moitié de l’équipe convertit chaque carte en heures, elle se dispute sur la vitesse, et les vitesses diffèrent d’une personne à l’autre. Décidez une fois pour toutes si une carte signifie une taille relative ou un temps.

## Quand le désaccord est le but

Une équipe d’accord sur tout au premier vote est peut-être ancrée. Les cartes sont cachées précisément pour que les avis se forment avant qu’on parle, et un grand écart est une information sur le travail. L’Agile Alliance cite parmi les pièges le fait de faire de la convergence une obligation plutôt qu’un résultat naturel de la conversation ([Agile Alliance](https://agilealliance.org/glossary/planning-poker/)).

La recherche soutient la discussion, avec une limite. Sur un projet logiciel, les estimations convenues en groupe au planning poker étaient moins optimistes et plus justes que la moyenne des estimations individuelles des mêmes tâches ([Moløkken-Østvold, Haugen et Benestad, 2008](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)). Une étude avec des équipes d’étudiants a trouvé l’effet inverse chez les étudiants : le planning poker aggravait leur excès d’optimisme. Les experts de la même étude s’en sortaient mieux qu’avec une simple moyenne, et les auteurs concluent que le biais diminue à mesure que l’expertise grandit ([Mahnič et Hovelja, 2012](https://dl.acm.org/doi/10.1016/j.jss.2012.04.005)).

Ce sont deux études isolées, dans des contextes particuliers. Ma lecture : la discussion aide surtout quand les personnes qui parlent connaissent le travail. Si votre équipe découvre une base de code, aucune règle de vote ne créera ce savoir. Passez une heure sur un spike, puis estimez.

## Vérifiez que cela a marché

Après la séance, listez les éléments mis de côté et pourquoi. Cette liste est votre ordre du jour d’affinage.

Free Planning Poker vous donne le reste :

- Le résultat d’un tour marque la carte la plus basse et la plus haute et liste qui a joué quoi.
- **Revoter** garde le sujet et efface les cartes.
- Le panneau Statistiques montre la part des tours avec consensus et l’écart typique.

Surveillez ces deux derniers chiffres sur quelques séances. S’ils ne bougent pas après l’introduction des stories de référence, regardez ensuite les tickets.

Pour la méthode du début à la fin, voyez le [guide du planning poker](/guide).

## Sources

Lu le 2026-12-09.

- [James Grenning : Planning Poker, ou comment éviter la paralysie par l’analyse en planifiant une version (2002)](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mountain Goat Software : ne faites pas la moyenne au planning poker](https://www.mountaingoatsoftware.com/agile/dont-average-during-planning-poker)
- [Mountain Goat Software : de meilleures estimations en story points](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)
- [Mountain Goat Software : les repères en story points](https://www.mountaingoatsoftware.com/agile/story-points/story-point-baselines)
- [Agile Alliance : Planning poker](https://agilealliance.org/glossary/planning-poker/)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Moløkken-Østvold, Haugen, Benestad : Using planning poker for combining expert estimates in software projects (2008)](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)
- [Mahnič, Hovelja : On using planning poker for estimating user stories (2012)](https://dl.acm.org/doi/10.1016/j.jss.2012.04.005)
