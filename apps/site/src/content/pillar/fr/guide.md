---
title: "Planning Poker en ligne : le guide complet"
heading: "Planning Poker en ligne : déroulé et animation"
description: "Le planning poker en ligne : les étapes d’un tour, les jeux de cartes et les story points, le sens d’un grand écart, le travail à distance et les erreurs."
published: 2026-11-22
updated: 2026-12-16
verdict: "Chacun choisit une carte en secret, tous révèlent en même temps et l’écart lance la discussion."
questions:
  - question: "Qu’est-ce que le planning poker ?"
    answer: "Une façon d’estimer le travail en équipe. Chacun choisit une carte en secret, toutes sont révélées au même instant, et l’équipe discute de l’écart entre la plus basse et la plus haute avant de retenir une valeur."
  - question: "Pourquoi les cartes suivent-elles la suite de Fibonacci ?"
    answer: "Les écarts entre les nombres grandissent avec la taille du travail, comme l’incertitude. Personne n’a à se disputer pour savoir si une story vaut 6 ou 7 : le choix est 5 ou 8."
  - question: "Que faire quand les votes sont très éloignés ?"
    answer: "Demandez aux personnes qui ont joué la carte la plus basse et la plus haute d’expliquer leur raisonnement, puis revotez. Si l’équipe reste divisée après quelques tours, précisez la story ou découpez-la."
  - question: "Quand une story est-elle trop grosse pour être estimée ?"
    answer: "Quand personne ne sait dire à quoi ressemble le travail terminé, ou quand elle dépasse la plus grande taille que votre équipe prend dans un sprint. Découpez-la et estimez les morceaux."
  - question: "Faut-il un compte pour estimer ?"
    answer: "Pas avec Free Planning Poker. Ouvrez une salle, partagez le lien et estimez. Ni compte, ni inscription, ni bandeau de cookies."
---

Le planning poker est une façon d’estimer le travail en équipe. Chacun choisit une carte en secret, les cartes se retournent au même instant et l’équipe parle de l’écart. C’est la discussion qui compte. Le nombre qui en sort est un sous-produit avec lequel planifier.

<!-- figure:split -->

Les équipes l’appellent aussi scrum poker. Le [Scrum Guide](https://scrumguides.org/scrum-guide.html) ne nomme aucune méthode d’estimation. Il dit que les développeurs qui feront le travail sont responsables du dimensionnement.

## D’où vient le planning poker

James Grenning raconte [ses débuts](https://wingman-sw.com/articles/planning-poker) : en 2002, à American Fork dans l’Utah, il animait une réunion de planification XP que deux personnes expérimentées remplissaient de débats pendant que les autres somnolaient. Il a distribué des fiches. Son [article d’avril 2002](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf) expose le jeu : le client lit une story, chaque programmeur écrit une estimation sans en parler, puis toutes les cartes sont retournées ensemble.

Son jeu avait des cartes pour 1, 2, 3, 5, 7 et 10 jours, plus l’infini pour une story trop grosse à estimer. Le but était que toute l’équipe participe, pas seulement les plus bavards ou les plus anciens. Grenning rapporte que la plupart des stories prenaient alors une minute environ, au lieu de 10 à 30.

Mike Cohn a fait connaître largement la méthode avec son livre [Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning), paru en 2005. [Wikipédia](https://en.wikipedia.org/wiki/Planning_poker) décrit le planning poker comme une variante de la méthode Wideband Delphi. Grenning écrit qu’il avait alors oublié Delphi, s’il l’avait jamais connue, et que l’idée venait d’un brainstorming silencieux dans un emploi précédent.

## Un tour de planning poker, pas à pas

Une personne mène la séance. Le product owner apporte les éléments et répond aux questions. Ceux qui feront le travail estiment.

1. **Présenter un élément.** Le product owner dit ce que c’est et pourquoi il compte.
2. **Poser des questions.** L’équipe clarifie les hypothèses et convient de ce qui doit être vrai pour que l’élément soit terminé.
3. **Choisir en secret.** Chacun prend une carte sans la montrer.
4. **Révéler ensemble.** Toutes les cartes se retournent à la fois.
5. **Parler des extrêmes.** Si les cartes diffèrent, les personnes à la carte la plus basse et à la plus haute s’expliquent d’abord.
6. **Revoter.** L’équipe choisit de nouveau avec ce qu’elle vient d’apprendre.
7. **Noter une valeur.** Arrêtez dès que l’équipe comprend assez l’élément pour planifier avec ce nombre.

L’accord parfait n’est pas le but. Mountain Goat Software parle d’[assez d’accord pour soutenir la décision](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker) à laquelle sert l’estimation. Un à trois tours suffisent en général. Ensuite, l’élément doit être précisé, découpé ou tranché par le product owner.

Les cartes cachées n’ont qu’une raison : l’ancrage. Dès que quelqu’un dit « c’est sûrement un trois », tout le monde a entendu trois. Certains s’en rapprochent, d’autres arrêtent de réfléchir. Un choix en privé donne à chacun un avis avant d’en entendre un autre.

Dans Free Planning Poker, la carte reste sur le serveur jusqu’à la révélation. Aucun autre navigateur ne la reçoit, personne ne peut tricher.

## Jeux de cartes et échelles

Un jeu est l’ensemble des valeurs avec lesquelles une équipe peut répondre. Les jeux utiles ont des écarts qui s’élargissent avec la taille, car [distinguer un 2 d’un 3 est facile, un 20 d’un 21 relève de la devinette](https://www.atlassian.com/agile/project-management/estimation).

- **Fibonacci :** 1, 2, 3, 5, 8, 13, 21. Le jeu par défaut de la salle, le point de départ habituel.
- **Fibonacci modifiée :** 0, ½, 1, 2, 3, 5, 8, 13, 20, 40, 100. Plus arrondie en haut, pour les séances avec de grands éléments en amont.
- **Tailles de T-shirt :** XS à XXL. Pour un premier passage grossier sur un backlog jamais dimensionné.
- **Puissances de deux :** 1, 2, 4, 8, 16, 32, 64. Chaque carte est le double de la précédente.
- **Personnalisé :** vos valeurs, si l’équipe a déjà une échelle de confiance.

Chaque jeu de la salle a une carte `?` pour « je n’en sais pas assez pour estimer » et une carte pause.

Pourquoi Fibonacci et non tous les nombres de 1 à 21 ? Les pas fins invitent aux disputes fines. Personne ne distingue un 6 d’un 7 à l’avance, le jeu propose donc [5 ou 8](https://www.atlassian.com/agile/project-management/fibonacci-story-points). Et pourquoi pas un jeu qui double ? « Exactement deux fois plus de travail » prétend à une précision que personne n’a. Avec Fibonacci, une tâche d’environ deux fois un 5 doit être [un 8 ou un 13](https://en.wikipedia.org/wiki/Planning_poker).

Le jeu compte moins que de l’utiliser toujours de la même façon. Une équipe qui change d’échelle perd l’historique avec lequel elle prévoit.

## Story points, et pourquoi pas des heures

Un story point est une unité de l’[effort d’un élément comparé à un autre](https://www.mountaingoatsoftware.com/blog/what-are-story-points). Il pèse le volume de travail, sa complexité et son risque. Un 2 vaut environ deux fois un 1, quelle que soit la personne qui le prend.

C’est ce que les heures ne savent pas faire. Une personne expérimentée et une nouvelle n’ont pas besoin du même temps pour la même tâche, elles se disputent donc sur les heures. Elles peuvent convenir qu’elle est deux fois plus grosse que le formulaire de connexion qu’elles connaissent.

Les points ne sont pas coupés du temps : l’effort concerne la durée. Ce qu’un point n’est pas, c’est un nombre d’heures fixe. Dès qu’« un point vaut huit heures » est une règle, l’estimation dépend de nouveau de qui fait le travail, et [l’intérêt de l’estimation relative disparaît](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker).

Voici un exemple de valeurs de référence pour le jeu par défaut. Écrivez les vôtres avec des stories que votre équipe a terminées : les exemples comptent plus que les mots.

| Story points | Ce que cela signifie en général |
|-|-|
| 1 | Un changement fait souvent, à un seul endroit |
| 2 | Du travail courant, quelques endroits de plus |
| 3 | Des étapes claires, mais un vrai travail ou un peu de soin |
| 5 | Des questions ouvertes sur la façon de faire |
| 8 | Un gros morceau, avec de l’incertitude ou du risque |
| 13 | Si gros ou flou qu’il vaut un découpage |
| 21 | Trop gros à planifier : à découper avant un sprint |

Une date sort tout de même des points, par la vélocité : les points que l’équipe termine en un sprint. Divisez les points restants par la vélocité des derniers sprints. Vous obtenez le nombre de sprints restants, à donner de préférence en fourchette. Les heures restent utiles quand [de l’argent ou une date ferme en dépendent](https://www.atlassian.com/agile/project-management/estimation), comme un contrat client ou un lancement.

Les points ont leurs critiques, dont l’une des personnes les plus proches de leur origine. Ron Jeffries écrit qu’il [a peut-être inventé les story points et le regrette](https://ronjeffries.com/articles/019-01ff/story-points/Index.html), si c’est le cas. Il les juge faibles pour prévoir la fin du travail et nuisibles pour comparer des équipes. Il conseille d’abandonner les estimations qui ne servent pas votre équipe.

## Ce que signifie un écart

L’écart est la distance entre la carte la plus basse et la plus haute. Étroit, il dit que l’équipe voit le même travail. Large, qu’elle ne le voit pas, et cela vaut plus que n’importe quelle moyenne.

- **La carte haute** désigne souvent un travail caché : migration de données, tests, revue de sécurité, cas limite.
- **La carte basse** peut désigner un raccourci : un composant existant, ou une conception plus simple.
- **Un `?`** dit que l’élément n’est pas prêt. Posez la question au product owner.

Ne le noyez pas dans une moyenne. Entre un 5 et un 13, appeler l’élément un 8 paraît juste et [jette le désaccord](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker) avant qu’on ait appris pourquoi il existait.

Dans Free Planning Poker, les cartes se retournent à leurs places, et le milieu de la table affiche la moyenne des cartes qui représentent un nombre. Lisez la carte Résultat avant ce chiffre : elle compte les votes par carte, marque la plus basse et la plus haute et liste qui a joué quoi. Quand tout le monde est d’accord, les cartes se rassemblent en une pile.

<!-- figure:spread -->

## Planning poker à distance

Une séance à distance suit le même tour. La différence : vous ne voyez pas qui est perdu, distrait ou en attente.

- **Envoyez les éléments avant,** pour que personne ne découvre un ticket pendant que les autres attendent.
- **Gardez un appel vocal ouvert.** Les cartes montrent que vous n’êtes pas d’accord, pas pourquoi.
- **Limitez le temps.** Arrêtez à l’heure réservée et mettez le reste de côté.
- **Sollicitez les discrets par leur prénom.** Les cartes cachées protègent leur vote, pas leur tour de parole.

Une salle partagée remplace le jeu physique. Ouvrez-en une, envoyez le lien, et chacun rejoint depuis un ordinateur ou un téléphone. Vous pouvez coller une liste de sujets ou importer un export CSV de Jira, Linear, GitHub ou Azure DevOps, puis copier les résultats en Markdown ou CSV. Le lien ne porte aucune langue : chacun lit la salle dans la sienne.

## Planning poker en grande équipe

Au-delà d’une dizaine de personnes, demandez-vous si c’est une seule équipe. Le [Scrum Guide](https://scrumguides.org/scrum-guide.html) décrit une équipe Scrum comme comptant d’ordinaire 10 personnes au plus et dit qu’une équipe trop grande devrait se réorganiser en plusieurs équipes avec un objectif produit et un backlog. Chacune peut alors estimer son travail.

Quand tout le groupe doit estimer ensemble :

- **Laissez voter ceux qui font le travail.** Les autres peuvent quand même [participer à la discussion](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating) sans carte.
- **Pesez les connaissances, pas les voix.** L’équipe ne prend pas le nombre le plus populaire. La personne qui a écrit le code en question [compte plus](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating) qu’une personne qui ne l’a jamais vu.
- **Désignez qui révèle,** pour que le groupe n’attende pas après lui-même.
- **N’écoutez que les extrêmes.** Deux voix, puis un nouveau vote. Trente explications, c’est une autre réunion.

Une salle accueille jusqu’à 30 joueurs, avec des spectateurs à côté de la table qui ne bloquent jamais une révélation.

## Les anti-patterns du planning poker

- **Dire un nombre avant la révélation.** Cela ancre la salle, autant jouer cartes sur table.
- **Faire la moyenne d’un désaccord.** L’équipe note un nombre et n’apprend rien.
- **Voter jusqu’à l’épuisement.** Un accord obtenu par fatigue n’en est pas un. Mettez l’élément de côté et notez la question ouverte.
- **Estimer ce qui n’est pas prêt.** Un nombre fait paraître planifié un élément flou.
- **Le product owner qui pousse les estimations vers le bas.** Il décide de ce qu’on construit, pas de sa taille.
- **Convertir les points en heures.** Vous obtenez des heures avec un arrondi en plus.
- **Comparer les équipes par la vélocité.** Chaque équipe a son échelle : un 5 ici n’est pas un 5 là.
- **Tout estimer.** Si un élément n’a besoin que d’une taille approximative, prenez une méthode plus rapide. Si personne ne décide rien avec le nombre, sautez-le.

## Est-ce que ça marche ?

Les preuves les meilleures sont modestes. Dans une [étude d’un projet logiciel](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058), publiée en 2008, la moitié des tâches ont été estimées au planning poker. Les estimations convenues par le groupe étaient moins optimistes et plus justes que la moyenne des estimations individuelles des mêmes personnes. Des experts qui estimaient seuls d’autres tâches du projet ont atteint une justesse comparable.

N’attendez donc pas une machine à prévoir. La même étude a aussi constaté que les tâches estimées au planning poker ont demandé plus d’effort, parce que leurs changements étaient plus complexes, peut-être à cause de ce que la discussion avait fait remonter.

## Sources

Lu le 2026-12-09.

- [James Grenning : les débuts du Planning Poker](https://wingman-sw.com/articles/planning-poker)
- [James Grenning : Planning Poker, l’article de 2002](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mike Cohn : Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning)
- [Mountain Goat Software : Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Mountain Goat Software : pourquoi toute l’équipe devrait participer à l’estimation](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating)
- [Mountain Goat Software : que sont les story points ?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Atlassian : estimation et story points](https://www.atlassian.com/agile/project-management/estimation)
- [Atlassian : story points en suite de Fibonacci](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Ron Jeffries : retour sur les story points](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
- [Moløkken-Østvold, Haugen et Benestad : Using planning poker for combining expert estimates](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)
- [Wikipédia : Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
