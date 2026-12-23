---
title: "Cartes planning poker : quel jeu choisir ?"
heading: "Quelles cartes de planning poker choisir ?"
description: "Fibonacci, Fibonacci modifiée, tailles de T-shirt, puissances de deux ou vos propres valeurs : à quoi sert chaque jeu de cartes et comment les comparer."
published: 2026-11-22
figure: result
updated: 2026-12-22
questions:
  - question: "Avec quel jeu une nouvelle équipe doit-elle commencer ?"
    answer: "Fibonacci, le jeu par défaut de la salle. Changez de jeu quand le travail le demande, par exemple en passant aux tailles de T-shirt pour un premier passage rapide sur un backlog."
  - question: "Pourquoi ne pas utiliser tous les nombres de 1 à 13 ?"
    answer: "Parce que l’équipe se met alors à discuter de petites différences qui ne comptent pas pour la planification. Atlassian présente les écarts entre les nombres de Fibonacci comme le remède : le choix se fait entre 5 et 8, ce qui aide l’équipe à rester concentrée sur l’essentiel."
  - question: "Une équipe peut-elle passer des tailles de T-shirt aux nombres ?"
    answer: "Oui. Dans la salle, chaque carte porte un nombre derrière son étiquette, et les tailles de T-shirt correspondent aux nombres de Fibonacci : l’historique et les statistiques se comparent d’un jeu à l’autre. Prenez le nombre associé comme une fourchette grossière et revotez avec des nombres sur les stories que vous allez vous engager à livrer."
  - question: "Que veut dire la carte « ? » ?"
    answer: "Dans la salle, elle permet de s’abstenir. Convenez d’un sens avec votre équipe avant le premier tour : voyez la section sur la carte ? et la carte pause."
  - question: "Une équipe peut-elle utiliser ses propres valeurs ?"
    answer: "Oui, la salle accepte des valeurs personnalisées. Gardez la liste courte et assurez-vous que chacun sait dire ce que représentent la plus petite et la plus grande."
---

Avec quel jeu de cartes votre équipe doit-elle estimer ? Prenez [Fibonacci](/glossary/fibonacci-sequence) tant que vous n’avez pas de raison d’en changer. Prenez les [tailles de T-shirt](/glossary/t-shirt-sizing) pour un passage grossier sur un travail que personne n’a encore dimensionné, et passez aux nombres pour les stories que vous allez vous engager à livrer.

## Les jeux de la salle

| Jeu | Ce que c’est |
|-|-|
| Fibonacci | Le jeu par défaut |
| Fibonacci modifiée | Une variante de Fibonacci |
| T-shirt | Des tailles au lieu de nombres |
| Puissances de deux | Chaque valeur est le double de la précédente |
| Personnalisé | Des valeurs choisies par l’équipe |

Chaque jeu a une carte `?` et une carte pause. Chaque carte porte aussi un nombre, et les tailles de T-shirt correspondent aux nombres de Fibonacci : l’historique se compare ainsi d’un jeu à l’autre. À la révélation, la distance entre deux cartes se compte en positions dans le jeu : le consensus fonctionne donc de la même façon pour les tailles et les nombres.

Vous jouez autour d’une table ? [Imprimez les cartes](/guides/printable-cards).

## Quel jeu pour quel travail

**Fibonacci.** Les écarts grandissent comme l’incertitude : 1 et 2 sont proches, 13 et 21 sont très éloignés. Sans 6 ni 7, personne ne se dispute sur cette différence ([Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)). Un simple doublement donnerait une fausse impression de précision ([Wikipédia](https://en.wikipedia.org/wiki/Planning_poker)).

**Fibonacci modifiée.** Une version courante donne 0, 1, 2, 3, 5, 8, 13, 20, 40 et 100 ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). Au-delà de 13, les valeurs sont arrondies, car une grosse story ne peut pas être estimée avec cette précision ([Wikipédia](https://en.wikipedia.org/wiki/Planning_poker)). Utilisez-la quand de grosses stories font partie de la séance.

**Tailles de T-shirt.** Elles servent à dégrossir et à aller vite, pas à prendre des engagements de sprint ([TeamRetro](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)). Prenez-les pour un backlog non dimensionné, une feuille de route ou un premier passage pour repérer les stories clairement trop grosses. Convenez d’abord d’une petite et d’une grande référence. Les tailles ne s’additionnent pas : réestimez avec des nombres les stories prévues prochainement si vous voulez une [vélocité](/glossary/velocity).

**Puissances de deux.** Wikipédia cite, à côté de Fibonacci, des jeux comme 1, 2, 4, 8 ([Wikipédia](https://en.wikipedia.org/wiki/Planning_poker)). Ils montent plus vite. Choisissez-les pour une raison que votre équipe peut énoncer.

**Valeurs personnalisées.** Chacun doit avoir la même idée de ce que représente chaque valeur. Pour le vérifier, reprenez les cinq dernières stories livrées avec la même valeur et demandez-vous si leur effort était comparable ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).

## La carte ? et la carte pause

La carte `?` signifie « je ne comprends pas assez bien pour estimer ». Dans la salle, elle permet de s’abstenir. La carte café signifie que l’équipe a besoin d’une pause. Décidez avant le premier tour de ce que déclenche un `?` : une question de clarification au product owner est une réponse courante. Une très grande valeur signale que la story est trop grosse pour être estimée : découpez-la ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

Choisissez un jeu pour la prochaine séance et gardez-le tant que vos stories y trouvent leur place.

## Sources

Sources consultées le 2026-12-22.

- [Mountain Goat Software : Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian : story points en suite de Fibonacci](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Atlassian : estimation et story points](https://www.atlassian.com/agile/project-management/estimation)
- [TeamRetro : estimation en tailles de T-shirt](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)
- [Wikipédia : Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
