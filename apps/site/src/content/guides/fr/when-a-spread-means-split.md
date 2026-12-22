---
title: "Planning poker : quand un grand écart impose de découper ?"
description: "Un grand écart est une information, pas un échec. Trois signes qu’une story doit être découpée plutôt que revotée, et ce que montre la salle à la révélation."
published: 2026-11-22
figure: split
updated: 2026-12-22
questions:
  - question: "Qu’est-ce que la salle appelle un désaccord ?"
    answer: "Un tour en désaccord est un tour où les cartes sont plus éloignées que des cartes voisines du jeu. La ligne de résumé indique alors « Désaccord : de 3 à 13 », et la carte Résultat nomme la place la plus basse et la plus haute, par exemple « Vote le plus bas : Anna ; le plus haut : Ben. » C’est une description des votes. Découper ou non la story reste une décision de l’équipe."
  - question: "Combien de revotes sont de trop ?"
    answer: "Mountain Goat Software indique qu’un à trois tours suffisent en général. Une équipe encore divisée après cela a une story qui doit être précisée, découpée ou tranchée par le product owner."
  - question: "Faut-il prendre la moyenne ?"
    answer: "Non. Mountain Goat Software juge la moyenne tentante parce qu’elle paraît efficace, et conseille de traiter le désaccord comme une information. Avec un jeu de nombres, la salle affiche la moyenne au milieu de la table, à côté des cartes."
  - question: "Qui parle en premier quand les cartes diffèrent ?"
    answer: "Les deux personnes qui ont joué la carte la plus basse et la plus haute. La salle les nomme dans le résultat. L’estimation haute désigne souvent un travail ou un risque caché, et la basse un raccourci que les autres n’ont pas vu."
  - question: "Que faire si l’écart ne porte que sur deux cartes voisines ?"
    answer: "La salle appelle cela un quasi-consensus. Mountain Goat Software indique qu’une équipe n’a pas besoin d’un accord parfait, mais d’assez d’accord pour la décision à laquelle sert l’estimation. L’équipe fixe alors une valeur finale sous Décider, ou revote."
---

Quand une équipe doit-elle découper une story au lieu de la [revoter](/glossary/re-vote) ? Découpez-la quand l’écart reste ouvert après un à trois tours, quand les votes le plus bas et le plus haut décrivent des volumes de travail différents, ou quand l’estimation dépasse la plus grande taille que votre équipe s’engage à traiter. Préciser la story et demander au product owner de trancher sont les autres façons de sortir d’un tour bloqué.

## Ce que montre la salle à la révélation

Après le retournement, les cartes restent face visible à leur place, et une ligne de résumé indique laquelle des trois situations s’est produite :

- **[Consensus](/glossary/consensus).** Toutes les cartes sont identiques. Cette valeur devient aussitôt la valeur finale du sujet, et la salle fête cela.
- **Presque d’accord.** Les cartes occupent seulement des positions voisines du jeu.
- **Désaccord.** Les cartes sont plus éloignées. La ligne indique « Désaccord : de 3 à 13 », et la carte Résultat nomme la place la plus basse et la plus haute : « Vote le plus bas : Anna ; le plus haut : Ben. »

La distance se mesure en positions dans le jeu, les règles valent donc aussi bien pour les [tailles de T-shirt](/glossary/t-shirt-sizing) que pour les nombres. Avec un jeu de nombres, le milieu de la table affiche la moyenne. La carte Résultat compte les votes par carte, marque la plus basse et la plus haute et liste qui a joué quoi.

La salle propose elle-même la décision. **Décider**, sous la table, réunit jusqu’à trois cartes entre la médiane et la moyenne, la plus haute marquée comme suggestion, et **Autre…** ouvre les autres cartes chiffrées du jeu. Un clic fixe la valeur finale. L’autre action est **Revoter**, qui garde le sujet et efface les cartes. La valeur finale apparaît dans la liste des sujets et peut y être corrigée.

## Trois signes que la story est trop grosse

**Les deux extrêmes décrivent un travail différent.** Mountain Goat Software conseille aux équipes de commencer par les estimations la plus haute et la plus basse, et note que la haute révèle souvent un travail, un risque ou une complexité cachés, tandis que la basse peut être tout aussi utile ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). Si l’explication de la carte la plus haute est une partie de la story que la carte la plus basse n’incluait pas, la story en contient probablement deux. Atlassian donne le même conseil : demandez aux deux de s’expliquer, car la personne à l’estimation haute a peut-être trouvé une complexité que les autres ont manquée, et celle à l’estimation basse connaît peut-être un raccourci ([Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)).

**Les votes ne convergent pas.** Mountain Goat Software indique qu’un à trois tours suffisent en général, et qu’au-delà l’élément doit être précisé, découpé ou tranché par le product owner ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). Un revote ne coûte pas cher dans la salle. Un sujet sans accord après le troisième tour est le signal.

**L’estimation dépasse votre plafond.** Le Scrum Guide décrit l’affinage comme le découpage des éléments du backlog en éléments plus petits et plus précis, et dit que les développeurs qui feront le travail sont responsables de leur dimensionnement ([Scrum Guide](https://scrumguides.org/scrum-guide.html)). Fixez votre propre plafond, puis considérez qu’une estimation au-dessus est une raison de découper.

## Après la décision

Si la story est découpée, saisissez ou collez les stories plus petites dans la salle comme sujets, une par ligne, et estimez-les une à une. Si elle reste entière, fixez une valeur sous **Décider**. N’allez pas chercher la moyenne : Mountain Goat Software la juge tentante parce qu’elle paraît efficace et conseille de traiter le désaccord comme une information, pas comme un problème à supprimer ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

## Sources

Lu le 2026-12-09.

- [Mountain Goat Software : Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian : story points en suite de Fibonacci](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
