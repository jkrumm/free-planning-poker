---
title: "Planning poker : quand un grand écart impose de découper ?"
description: "Un grand écart est une information, pas un échec. Trois signes qu’une story doit être découpée plutôt que revotée, et ce que montre la salle à la révélation."
published: 2026-11-22
figure: split
updated: 2026-12-22
draft: false
questions:
  - question: "Qu’appelle la salle un désaccord ?"
    answer: "Un tour en désaccord est un tour où les cartes sont plus éloignées que des cartes voisines du jeu. La ligne de résultat affiche alors « Désaccord : de 3 à 13 », et la carte de résultat nomme les places la plus basse et la plus haute, par exemple « Vote le plus bas : Anna ; le plus haut : Ben ». C’est une description des votes. Découper ou non la story est la décision de l’équipe."
  - question: "Combien de nouveaux votes sont de trop ?"
    answer: "Un second vote, une fois que les deux extrêmes ont parlé, suffit en général. Une équipe encore divisée après un troisième a une story à clarifier, à découper ou à faire trancher par le product owner."
  - question: "Faut-il décider d’après la moyenne ?"
    answer: "Non. Une moyenne paraît efficace et cache le désaccord, qui est une information sur la story. Avec un jeu de nombres, la salle affiche la moyenne au milieu de la table, à côté des cartes."
  - question: "Qui explique en premier quand les cartes divergent ?"
    answer: "Les deux personnes qui ont joué la carte la plus basse et la plus haute. La salle les nomme toutes deux dans le résultat. L’estimation haute signale souvent un travail ou un risque caché, la basse un raccourci que les autres n’ont pas vu."
  - question: "Et si l’écart se limite à deux cartes voisines ?"
    answer: "La salle parle de quasi-consensus. Une équipe a besoin d’assez d’accord pour la décision que sert l’estimation, pas de cartes identiques. Elle choisit une valeur finale sous Décider, ou revote."
---

Quand une équipe doit-elle découper une story au lieu de revoter ? Découpez-la quand la voix la plus basse et la plus haute décrivent des quantités de travail différentes, quand un [second vote](/glossary/re-vote) les laisse éloignées, ou quand l’estimation dépasse la plus grande taille à laquelle votre équipe s’engage.

## Ce que montre la salle à la révélation

Une fois les cartes retournées, une ligne de résultat dit laquelle des trois situations s’est produite :

- **[Consensus](/glossary/consensus).** Toutes les cartes sont identiques, et cette valeur devient la valeur finale du sujet.
- **Quasi-consensus.** Les cartes occupent des positions voisines du jeu.
- **Désaccord.** Les cartes sont plus éloignées. La ligne affiche « Désaccord : de 3 à 13 », et la carte de résultat nomme les deux extrêmes : « Vote le plus bas : Anna ; le plus haut : Ben ».

La distance se compte en positions dans le jeu : cela vaut donc aussi pour les [tailles de T-shirt](/glossary/t-shirt-sizing). Un désaccord décrit les votes, pas la story : la découper ou non revient à l’équipe. **Décider**, sous la table, propose jusqu’à trois cartes entre la médiane et la moyenne, et un clic fixe la valeur. **Revoter** garde le sujet et retire les cartes.

## Trois signes que la story est trop grosse

**Les deux extrêmes décrivent des travaux différents.** Demandez aux deux d’expliquer. La carte haute révèle souvent un travail ou un risque caché, la basse un raccourci ([Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)). Si l’explication de la voix la plus haute contient une partie que la plus basse n’avait pas comptée, la story en contient probablement deux.

**Les votes ne convergent pas.** Un nouveau vote coûte peu dans la salle, un troisième apporte rarement quelque chose. Une story encore divisée doit alors être clarifiée, découpée ou tranchée par le product owner ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

**L’estimation dépasse votre plafond.** Le raffinement consiste à découper les éléments du backlog en éléments plus petits et plus précis, et les développeurs qui font le travail sont responsables de leur dimensionnement ([Scrum Guide](https://scrumguides.org/scrum-guide.html)). Fixez un plafond et découpez ce qui le dépasse. Une story aussi grosse tient rarement dans un sprint d’un seul bloc.

## Après la décision

Si la story est découpée, collez les petites stories dans la salle comme sujets, une par ligne, et estimez-les une à une. Si elle reste entière, décidez une valeur sous **Décider**. Ne prenez pas la moyenne : elle paraît efficace et cache le désaccord, qui est une information ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

Une question de clarification ou une décision produit peut aussi débloquer un tour, demandez-les donc d’abord. Le découpage concerne le cas où la story contient deux travaux. Si aucune des deux moitiés ne peut être nommée, l’équipe n’en sait pas encore assez : notez ce qui manque et passez à la story suivante.

## Sources

Consultées le 2026-12-22.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
