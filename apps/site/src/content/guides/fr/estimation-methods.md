---
title: Planning poker ou autre estimation ?
heading: "Planning poker ou autre méthode d’estimation : laquelle ?"
description: "Planning poker, estimation par affinité, Magic Estimation, tailles de T-shirt et Wideband Delphi : backlog, groupe, temps, résultat et étapes."
published: 2026-12-23
updated: 2026-12-23
draft: false
questions:
  - question: "Quelle méthode est la plus rapide pour un grand backlog ?"
    answer: "Magic Estimation et l’estimation par affinité traitent beaucoup d’éléments en une réunion, car chacun les place en silence et on n’en discute ensuite que quelques-uns."
  - question: "Peut-on combiner le planning poker avec une autre méthode ?"
    answer: "Oui. Donnez une taille approximative à tout le backlog par affinité ou Magic Estimation, puis utilisez le planning poker pour les éléments proches, contestés, étonnamment gros ou importants."
  - question: "Les tailles de T-shirt sont-elles une méthode différente du planning poker ?"
    answer: "Pas forcément. On peut trier par tailles sans cartes, et les tailles sont aussi un jeu de cartes pour le planning poker."
---

Quelle méthode d’estimation une équipe doit-elle utiliser ? Prenez le [planning poker](/glossary/planning-poker) pour un petit nombre d’éléments dont il faut parler. Changez quand le backlog, le groupe, le temps ou le résultat voulu appellent l’une de quatre autres : l’estimation par affinité quand il y a trop d’éléments pour les prendre un à un, Magic Estimation pour un premier chiffre sur 100 ou plus en une courte réunion, les tailles de T-shirt pour une équipe qui découvre l’estimation relative, et Wideband Delphi pour une liste de tâches et une fourchette avant la validation d’un projet.

|Méthode|Backlog ; groupe|Temps ; résultat|
|-|-|-|
|Planning poker|Peu d’éléments à discuter; ceux qui font le travail|Objectif d’environ 20 éléments par heure; story points|
|Estimation par affinité|Trop pour les prendre un à un; ceux qui font le travail|Environ 60 éléments par heure, parfois plus de 100; points approximatifs et une liste à discuter|
|Magic Estimation|100 à 200 éléments; l’équipe, le Product Owner observe|10 à 15 minutes annoncées; une place sur l’échelle pour chaque story|
|Tailles de T-shirt|Un premier passage; aucun chiffre|Aucun chiffre; tailles comme S, M et L|
|Wideband Delphi|Jusqu’à plusieurs dizaines de tâches; modérateur, chef de projet, 2 à 4 estimateurs|Plusieurs réunions plus la préparation; liste de tâches et fourchette en heures|

Chaque chiffre est sourcé dans la section de la méthode.

## Estimation par affinité

Dans l’estimation par affinité, ceux qui font le travail rangent les éléments sous des valeurs de story points, surtout en silence ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/affinity-estimation), la source de cette section).

1. Placez les valeurs de story points en colonnes croissantes.
2. Quelqu’un lit brièvement un élément.
3. Un estimateur le place sous une valeur sans parler.
4. Les autres peuvent le déplacer une fois, en silence.
5. Si quelqu’un veut le déplacer une seconde fois, il va dans la pile à discuter.
6. Estimez cette pile au planning poker.

Préférez-la au planning poker quand il y a trop d’éléments pour les estimer un à un. Une équipe traite en général environ 60 éléments par heure, parfois plus de 100, contre un objectif indicatif d’environ 20 au planning poker. Vous obtenez des points approximatifs et une liste d’éléments à examiner. Le prix : peu de discussion, et des estimations souvent moins précises.

## Magic Estimation

Dans Magic Estimation, tout le monde place des stories sur une échelle en parallèle. Boris Gloger l’a développée à partir de l’idée d’estimation par affinité de Lowell Lindstrom. Ces étapes viennent du livre de Gloger, cité sur [borisgloger.com](https://www.borisgloger.com/blog/dynamic-magic-estimation-funktionalitaet-schaetzen-3-0) (en allemand).

1. Le Product Owner prépare les stories et les répartit équitablement.
2. Disposez l’échelle.
3. En silence et sans gestes, chacun place ses stories sur l’échelle en même temps.
4. Chacun déplace ensuite les stories des autres avec lesquelles il n’est pas d’accord, autant de fois que nécessaire.
5. Le Product Owner marque les stories qui ne cessent de bouger, car elles doivent être clarifiées.
6. C’est fini quand plus personne ne déplace rien.

Préférez-la au planning poker quand un backlog entier de 100 éléments ou plus a besoin d’un premier chiffre en une courte réunion. Selon le [compte rendu de David Campey](https://campey.blogspot.com/2010/09/magic-estimation.html) d’une séance de Gloger, Gloger annonçait 10 à 15 minutes pour 100 à 200 éléments. Le prix : personne n’explique rien pendant ce temps.

## Tailles de T-shirt

Avec les [tailles de T-shirt](/glossary/t-shirt-sizing), l’équipe étiquette les éléments S, M, L et ainsi de suite en les comparant ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/estimating-with-tee-shirt-sizes)). Les étapes suivent [TeamRetro](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/).

1. Mettez-vous d’accord sur un petit et un grand élément de référence.
2. Donnez une taille à chaque élément.
3. Discutez des éléments sur lesquels vous divergez.

Préférez-les au planning poker quand l’équipe découvre l’estimation relative. Le prix : les tailles ne s’additionnent pas, et le XL de l’un n’est pas celui de l’autre. Les équipes associent alors des nombres, par exemple M = 5 et L = 10, puis passent aux nombres. Les tailles servent aussi de jeu de cartes au planning poker.

## Wideband Delphi

Wideband Delphi estime des tâches en heures au fil de plusieurs tours anonymes avec un modérateur. Barry Boehm et ses collègues l’ont tirée de la méthode Delphi au début des années 1970. Cette section suit Karl Wiegers en trois parties : [les participants](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-1/), [les tours](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-2/) et [les résultats](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-3/).

1. Le modérateur, le chef de projet et deux à quatre autres estimateurs se réunissent pour le lancement.
2. Chaque estimateur dresse seul la liste des tâches et les estime en heures.
3. En réunion d’estimation, le modérateur affiche les chiffres anonymement sur un graphique et chacun révise le sien en silence sur plusieurs tours.
4. On s’arrête après quatre tours, après environ deux heures, quand les chiffres sont assez proches ou quand plus personne ne change.
5. Fusionnez les tâches et revoyez-les lors d’une autre réunion.

Préférez-la au planning poker quand un projet a besoin d’une liste de tâches et d’une fourchette avant validation, et que les personnes influentes ne doivent pas orienter le chiffre. Vous obtenez une liste de tâches, des hypothèses et une fourchette en heures : la moyenne est le cas prévu, la valeur basse le meilleur et la haute le pire. Elle convient jusqu’à plusieurs dizaines de tâches. Le prix : plusieurs réunions et de la préparation.

## D’autres techniques

Elles suivent la [liste de Parabol](https://www.parabol.co/blog/agile-estimation-techniques/).

- **Estimation à trois points.** Demandez une valeur optimiste (O), la plus probable (M) et une pessimiste (P). La moyenne triangulaire vaut (O + M + P) / 3, la moyenne bêta (O + 4M + P) / 6.
- **Vote par gommettes.** Chacun pose des points sur les stories, plus de points pour plus d’effort. Gardez les votes cachés jusqu’à la fin, sinon les premiers points ancrent les autres.
- **Système de seaux.** Un grand backlog est trié en seaux de taille proche.
- **#NoEstimates.** Renoncez aux tailles et prévoyez à partir du travail terminé : [pourquoi estimer encore ?](/blog/why-still-estimate)

## Quand choisir le planning poker

Au planning poker, chacun choisit une carte en secret, tout le monde la révèle en même temps et l’équipe ne discute que des désaccords. [James Grenning l’a décrit en 2002](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf) : la plupart des stories prenaient environ une minute et, sans discussion, prévenait Grenning, les estimations peuvent perdre leur sens.

C’est le meilleur choix quand les éléments méritent une discussion attentive ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/affinity-estimation)). Vous pouvez combiner : d’abord l’affinité ou Magic Estimation, puis le planning poker pour les éléments proches, contestés, étonnamment gros ou importants.

## Sources

Sources consultées le 2026-12-23.

- [James Grenning: Planning Poker (2002)](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mountain Goat Software: Affinity Estimation](https://www.mountaingoatsoftware.com/agile/story-points/affinity-estimation)
- [Mountain Goat Software: Estimating with Tee Shirt Sizes](https://www.mountaingoatsoftware.com/agile/estimating-with-tee-shirt-sizes)
- [TeamRetro: T-shirt sizing](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)
- [borisgloger: Dynamic Magic Estimation (en allemand)](https://www.borisgloger.com/blog/dynamic-magic-estimation-funktionalitaet-schaetzen-3-0)
- [Parabol: 12 agile estimation techniques](https://www.parabol.co/blog/agile-estimation-techniques/) (consulté le 24 décembre 2026)
- [David Campey: Magic Estimation](https://campey.blogspot.com/2010/09/magic-estimation.html)
- [Karl Wiegers: Wideband Delphi Team Estimation, Part 1](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-1/)
- [Karl Wiegers: Wideband Delphi Team Estimation, Part 2](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-2/)
- [Karl Wiegers: Wideband Delphi Team Estimation, Part 3](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-3/)
