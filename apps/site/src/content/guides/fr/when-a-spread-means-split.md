---
title: "Quand découper une user story ?"
heading: "Grand écart au planning poker : revoter ou découper ?"
description: "Trois signes qu’une user story doit être découpée plutôt que revotée, et ce que montre la salle à la révélation."
published: 2026-11-22
figure: split
updated: 2026-12-22
questions:
  - question: "Qu’est-ce que la salle appelle un désaccord ?"
    answer: "Un tour en désaccord est un tour où les cartes sont plus éloignées que des cartes voisines du jeu. La ligne de résumé indique alors « Désaccord : de 3 à 13 », et la carte Résultat nomme les personnes qui ont voté le plus bas et le plus haut, par exemple « Vote le plus bas : Anna ; le plus haut : Ben. » C’est une description des votes. Découper ou non la story reste une décision de l’équipe."
  - question: "Combien de nouveaux votes sont de trop ?"
    answer: "Un second vote, une fois que les deux extrêmes ont parlé, suffit généralement. Si l’équipe reste divisée après un troisième tour, la story doit être précisée, découpée ou soumise à l’arbitrage du product owner."
  - question: "Faut-il prendre la moyenne ?"
    answer: "Non. Une moyenne paraît efficace et cache le désaccord, qui est une information sur la story. Avec un jeu de nombres, la salle affiche la moyenne au milieu de la table, à côté des cartes."
  - question: "Qui parle en premier quand les cartes diffèrent ?"
    answer: "Les deux personnes qui ont joué la carte la plus basse et la plus haute. La salle les nomme dans le résultat. L’estimation haute signale souvent un travail ou un risque caché, et la basse un raccourci que les autres n’ont pas vu."
  - question: "Que faire si l’écart ne porte que sur deux cartes voisines ?"
    answer: "La salle affiche alors « Presque d’accord ». Une équipe a besoin d’assez d’accord pour la décision que l’estimation doit éclairer. L’équipe fixe alors une valeur finale sous Décider, ou revote."
---

Quand une équipe doit-elle découper une story au lieu de revoter ? Découpez-la quand les votes le plus bas et le plus haut décrivent des volumes de travail différents, quand un [second vote](/glossary/re-vote) les laisse éloignés, ou quand l’estimation dépasse la plus grande taille que votre équipe s’engage à traiter.

## Ce que montre la salle

Une fois les cartes retournées, une ligne de résumé indique laquelle des trois situations s’est produite :

- **[Consensus](/glossary/consensus).** Toutes les cartes sont identiques, et cette valeur devient la valeur finale du sujet.
- **Presque d’accord.** Les cartes occupent des positions voisines du jeu.
- **Désaccord.** Les cartes sont plus éloignées. La ligne indique « Désaccord : de 3 à 13 », et la carte Résultat nomme les deux extrêmes : « Vote le plus bas : Anna ; le plus haut : Ben. »

La distance se compte en positions dans le jeu, cela vaut donc aussi pour les [tailles de T-shirt](/glossary/t-shirt-sizing). Un désaccord décrit les votes, pas la story : la découper ou non reste la décision de l’équipe. **Décider**, sous la table, propose jusqu’à trois cartes entre la médiane et la moyenne, et un clic fixe la valeur. **Revoter** garde le sujet et efface les cartes.

## Trois signes que la story est trop grosse

**Les deux extrêmes décrivent un travail différent.** Demandez aux deux de s’expliquer. La carte haute révèle souvent un travail ou un risque caché, la basse un raccourci ([Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)). Si la personne qui a voté le plus haut évoque un travail que celle qui a voté le plus bas n’avait pas compté, la story en contient probablement deux.

**Les votes ne convergent pas.** Un nouveau vote ne coûte pas cher dans la salle, mais un troisième apporte rarement quelque chose. Une story qui divise encore doit alors être précisée, découpée ou arbitrée par le product owner ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

**L’estimation dépasse votre plafond.** L’affinage découpe les éléments du backlog en éléments plus petits et plus précis, et les développeurs qui font le travail sont responsables de leur dimensionnement ([Scrum Guide](https://scrumguides.org/scrum-guide.html)). Fixez un plafond et découpez ce qui le dépasse. Une story aussi grosse tient rarement d’un seul bloc dans un sprint.

## Comment la découper

Coupez selon ce que l’utilisateur peut voir, pas selon les couches du code. Ces modèles viennent du [guide de Humanizing Work](https://www.humanizingwork.com/the-humanizing-work-guide-to-splitting-user-stories/) :

- **Étapes du parcours.** Livrez d’abord une tranche fine de tout le parcours, puis les étapes intermédiaires.
- **Opérations.** Une story qui parle de « gérer » cache souvent créer, modifier et supprimer.
- **Règles ou données.** Une règle ou un type de données d’abord, les autres en stories séparées.
- **Simple et complexe.** Construisez la version la plus simple et faites de chaque variante une story.
- **Spike.** Si personne ne sait comment la construire, explorez d’abord en temps limité. Le guide y voit le dernier recours.

## Après la décision

Si la story est découpée, collez les stories plus petites dans la salle comme sujets, une par ligne, et estimez-les une à une. Si elle reste entière, fixez une valeur sous **Décider**. Ne vous rabattez pas sur la moyenne : elle paraît efficace mais cache le désaccord, qui est une information ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

Une question de clarification ou une décision produit peut aussi débloquer un tour, commencez donc par là. Le découpage est fait pour le cas où la story contient deux chantiers distincts. Si aucune des deux moitiés ne peut être nommée, l’équipe n’en sait pas encore assez : notez ce qui manque et passez à la story suivante.

## Sources

Sources consultées le 2026-12-22.

- [Mountain Goat Software : Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian : story points en suite de Fibonacci](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Humanizing Work: Guide to splitting user stories](https://www.humanizingwork.com/the-humanizing-work-guide-to-splitting-user-stories/) (consulté le 24 décembre 2026)
