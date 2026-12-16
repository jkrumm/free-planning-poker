---
title: "Combien de temps doit durer un tour de planning poker ?"
description: "Aucune norme ne fixe la durée par élément. Ce que disent les sources, un budget de temps à essayer, où passent les minutes et comment mesurer vos tours."
published: 2026-12-09
figure: agreement
updated: 2026-12-16
questions:
  - question: "Existe-t-il une durée officielle pour le planning poker ?"
    answer: "Non. Le Scrum Guide limite la durée de la planification de sprint dans son ensemble et ne fixe aucun temps pour estimer un élément. Le planning poker lui-même ne vient pas de Scrum."
  - question: "Combien de tours pour un élément ?"
    answer: "Mountain Goat Software indique qu’un à trois tours suffisent en général. Davantage signifie que l’élément doit être précisé, découpé ou tranché par le product owner."
  - question: "Faut-il un minuteur ?"
    answer: "Servez-vous-en pour clore une discussion qui n’apporte plus rien de nouveau, pas pour presser le choix d’une carte. Un minuteur qui coupe la seule personne ayant vu un risque coûte plus qu’il ne rapporte."
  - question: "Combien de temps doit durer toute la séance ?"
    answer: "Multipliez le nombre d’éléments par vos minutes habituelles par élément et ajoutez une marge pour ceux qui traînent. Si cela dépasse une heure, je réserverais une deuxième séance."
---

Combien de temps doit durer un tour de planning poker ? Aucune norme ne le dit. Pour commencer, prévoyez deux à trois minutes par élément en moyenne, tous les votes compris. Laissez la plupart des éléments se régler en un vote, accordez au plus trois votes à un désaccord et mettez de côté un élément qui dépasse cinq ou six minutes.

Ces chiffres sont ma suggestion, pas une mesure. Voici ce que disent les sources et comment trouver le chiffre de votre propre équipe.

## Ce que disent les sources

James Grenning a décrit le planning poker en 2002, après une réunion où deux personnes expérimentées débattaient pendant que les autres somnolaient. Son article ne fixe aucune limite de temps ([l’histoire derrière](https://wingman-sw.com/articles/planning-poker)). Il rapporte qu’au lieu de 10, 20 ou 30 minutes par story, la plupart des estimations prenaient « a minute or so » ([Grenning](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)).

La description du jeu sur Wikipédia cite un sablier comme matériel facultatif : le modérateur ou le product owner peut le retourner et, quand il est écoulé, la discussion s’arrête et l’équipe revote ([Wikipédia](https://en.wikipedia.org/wiki/Planning_poker)).

Mountain Goat Software ne donne pas non plus de nombre de minutes. Le site conseille de limiter la discussion pour qu’un seul élément n’absorbe pas toute la séance, et indique qu’un à trois tours suffisent en général ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

Le Scrum Guide limite la planification de sprint à huit heures au plus pour un sprint d’un mois, et dit que l’évènement est généralement plus court pour des sprints plus courts. Il ne dit rien du temps que doit prendre une estimation ([Scrum Guide](https://scrumguides.org/scrum-guide.html)). Pour l’affinage, Atlassian indique que la plupart des équipes ont besoin d’environ 30 minutes, dans une réunion précédant chaque planification de sprint ([Atlassian](https://www.atlassian.com/agile/scrum/backlog-refinement)).

## Où passent les minutes

Le vote est la partie peu coûteuse : choisir une carte prend quelques secondes une fois l’élément compris. Les minutes partent ailleurs, et chaque endroit a son remède.

- **Lire l’élément pour la première fois.** Si la moitié de l’équipe ouvre le ticket pendant la réunion, les premières minutes sont de la lecture, pas de l’estimation. Envoyez la liste la veille.
- **Des questions auxquelles le product owner ne peut pas répondre.** Aucune discussion ne remplace une réponse manquante. Notez la question, passez l’élément et revenez-y.
- **Concevoir la solution.** « On pourrait utiliser une file » est le début d’une réunion de conception. Une partie est nécessaire, car l’estimation dépend de l’approche. Une fois les options nommées et dimensionnées, arrêtez. Le choix entre elles peut attendre la personne qui le réalisera.
- **Un élément trop gros.** Les cartes s’écartent et chaque nouveau tour révèle une autre partie du travail. Cela appelle un découpage, pas une discussion plus longue.

## Un budget à essayer

Pour un élément, comme point de départ :

| Étape | Durée |
|-|-|
| Le product owner présente l’élément | 1 minute |
| Questions, puis chacun choisit une carte | 1 minute |
| Révélation ; si les cartes sont proches, on fixe et on avance | 30 secondes |
| Si elles diffèrent : la plus basse et la plus haute s’expliquent, puis revote | 2 minutes |

Un élément facile prend environ deux minutes et demie. Un élément disputé en prend quatre et demie jusqu’au deuxième vote, et un troisième vote le porte à six environ. Puis arrêtez : notez la question ouverte, mettez l’élément de côté et prenez le suivant.

Pour la séance, multipliez. Douze éléments à trois minutes font 36 minutes : réservez 45 et gardez de la marge pour ceux qui traînent. Pour 40 éléments, réservez deux séances plutôt qu’un long après-midi. Changez tous ces chiffres après deux séances à vous.

## À quoi sert un minuteur

Un minuteur sert à une chose : la discussion qui n’apporte plus rien de neuf. Il permet à n’importe qui de la clore sans être impoli.

C’est un mauvais outil pour le vote lui-même : une personne qui a besoin de plus de temps pour se décider a peut-être vu quelque chose. Dans la discussion, l’estimation basse peut révéler un raccourci et la haute un risque caché. Quelques minutes là-dessus peuvent éviter une mauvaise estimation ou une surprise pendant le sprint ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)).

Un test utile pendant que l’horloge tourne : la décision changerait-elle ? Si le product owner classerait l’élément de la même façon qu’il vaille 5 ou 8, l’équipe n’a pas besoin de trancher. Le même article pose exactement cette question.

Dans Free Planning Poker, le minuteur de tour est facultatif : désactivé, 30, 60 ou 120 secondes, réglé pour toute la salle et appliqué à partir du tour suivant. Quand il expire, rien ne se passe sauf si la révélation automatique est activée. Si elle l’est, un court compte à rebours avant la révélation démarre, et chacun peut l’annuler.

Un vote lent n’a pas besoin de minuteur. Après 20 secondes, dès que quelqu’un a voté, la salle nomme les personnes qui manquent encore et vous pouvez leur faire signe.

## Mesurez le vôtre

Vous n’aurez pas à deviner longtemps. Le panneau Statistiques de la salle montre le temps médian entre le début d’un tour et sa révélation, sur les tours joués dans la salle. C’est le temps jusqu’au retournement des cartes, pas le temps total par élément : la discussion qui suit s’ajoute. Le récapitulatif de la séance liste chaque sujet avec son nombre de tours et le temps qu’ils ont pris, et se copie en Markdown ou s’exporte en CSV.

Regardez-le après deux ou trois séances et posez deux questions :

- **Quels éléments ont demandé le plus de tours ?** Relisez leurs descriptions. Si elles étaient floues, corrigez la façon d’écrire les tickets avant de raccourcir quoi que ce soit.
- **La médiane grimpe-t-elle ?** De nouvelles personnes, une partie inconnue du code ou des éléments plus gros peuvent l’expliquer. Trouvez laquelle avant d’ajouter une règle.

Un tour court n’est pas le but. Le but est une estimation en laquelle l’équipe a confiance, obtenue sans gâcher la matinée de personne. Si l’élément le plus long de la journée a aussi révélé le plus gros risque, c’était du temps bien employé.

Pour la méthode du début à la fin, voyez le [guide du planning poker](/guide).

## Sources

Lu le 2026-12-09.

- [James Grenning : Planning Poker, ou comment éviter la paralysie par l’analyse en planifiant une version (2002)](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Wingman Software : Planning Poker](https://wingman-sw.com/articles/planning-poker)
- [Wikipédia : Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
- [Mountain Goat Software : Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Mountain Goat Software : de meilleures estimations en story points](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)
- [Atlassian : affinage du backlog](https://www.atlassian.com/agile/scrum/backlog-refinement)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
