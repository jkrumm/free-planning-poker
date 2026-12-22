---
title: "Planning poker : quel jeu de cartes choisir pour votre équipe ?"
description: "Fibonacci, Fibonacci modifiée, tailles de T-shirt, puissances de deux ou vos propres valeurs : à quoi sert chaque jeu de cartes et comment les comparer."
published: 2026-11-22
figure: result
updated: 2026-12-22
questions:
  - question: "Avec quel jeu une nouvelle équipe doit-elle commencer ?"
    answer: "Fibonacci, le jeu par défaut de la salle. Changez de jeu quand le travail le demande, par exemple les tailles de T-shirt pour un premier passage rapide sur un backlog."
  - question: "Pourquoi ne pas utiliser tous les nombres de 1 à 13 ?"
    answer: "Parce que l’équipe se met alors à discuter de petites différences qui ne comptent pas pour la planification. Atlassian présente les écarts entre les nombres de Fibonacci comme le remède : le choix se fait entre 5 et 8, ce qui garde l’équipe sur l’essentiel."
  - question: "Une équipe peut-elle passer des tailles de T-shirt aux nombres ?"
    answer: "Oui. Dans la salle, chaque carte porte un nombre derrière son étiquette, et les tailles de T-shirt correspondent aux nombres de Fibonacci : l’historique et les statistiques se comparent d’un jeu à l’autre. Prenez le nombre associé comme une fourchette grossière et revotez avec des nombres sur les stories que vous allez engager."
  - question: "Que veut dire la carte ? ?"
    answer: "Dans la salle, elle permet de s’abstenir. Convenez d’un sens avec votre équipe avant le premier tour : voyez la section sur la carte ? et la carte pause."
  - question: "Une équipe peut-elle utiliser ses propres valeurs ?"
    answer: "Oui, la salle accepte des valeurs personnalisées. Gardez la liste courte et assurez-vous que chacun sait dire ce que représentent la plus petite et la plus grande."
---

Avec quel jeu de cartes votre équipe doit-elle estimer ? Prenez [Fibonacci](/glossary/fibonacci-sequence) tant que vous n’avez pas de raison d’en changer. Prenez les [tailles de T-shirt](/glossary/t-shirt-sizing) pour un passage rapide et grossier sur un travail que personne n’a encore dimensionné, et passez aux nombres pour les stories que vous allez engager.

## Les jeux de la salle

Free Planning Poker propose cinq types de jeux :

| Jeu | Ce que c’est |
|-|-|
| Fibonacci | Le jeu par défaut |
| Fibonacci modifiée | Une variante de Fibonacci |
| T-shirt | Des tailles au lieu des nombres |
| Puissances de deux | Chaque valeur est le double de la précédente |
| Personnalisé | Des valeurs choisies par l’équipe |

Trois faits valables pour tous :

- Chaque jeu a une carte `?` et une carte pause.
- Chaque carte porte un nombre derrière son étiquette, et les tailles de T-shirt correspondent aux nombres de Fibonacci. C’est ainsi que l’historique et les statistiques d’une équipe se comparent d’un jeu à l’autre.
- La révélation mesure la distance entre deux cartes en positions dans le jeu, pas en nombres. Les mêmes règles de consensus et de quasi-consensus valent pour les tailles de T-shirt comme pour les nombres.

## Quel jeu pour quel travail

**Fibonacci.** Les écarts entre les nombres grandissent, comme l’incertitude du travail : la différence entre 1 et 2 est petite, le saut de 13 à 21 est grand. Une équipe qui ne peut pas jouer un 6 ou un 7 ne se dispute pas sur la différence et choisit 5 ou 8 ([Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)). Doubler prétendrait à trop de précision : une tâche d’environ deux fois l’effort d’un 5 vaut un peu moins que le double (8) ou un peu plus (13), et « exactement le double » serait d’une précision trompeuse ([Wikipédia](https://en.wikipedia.org/wiki/Planning_poker)).

**Fibonacci modifiée.** Mountain Goat Software décrit un jeu type avec 0, 1, 2, 3, 5, 8, 13, 20, 40 et 100 ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). Au-delà de 13, les valeurs sont arrondies : une équipe qui joue 21 prétend à plus de précision qu’une estimation d’un élément aussi gros n’en a ([Wikipédia](https://en.wikipedia.org/wiki/Planning_poker)). Utilisez-le quand de gros éléments font partie de la séance.

**Tailles de T-shirt.** TeamRetro le dit clairement : le T-shirt sizing sert à dégrossir et à aller vite, pas à engager un sprint ([TeamRetro](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)). Prenez-le quand le travail est en amont et encore flou : un backlog que personne n’a dimensionné, une feuille de route, un premier passage pour repérer les éléments clairement trop gros. Convenez d’abord d’une petite et d’une grande référence, sinon les tailles dérivent. TeamRetro rappelle aussi que les tailles ne s’additionnent pas (un S plus un M ne fait pas un L) : elles ne donnent donc pas de [vélocité](/glossary/velocity), à la différence des story points. Réestimez avec des nombres les stories à court terme.

**Puissances de deux.** Wikipédia cite, à côté de Fibonacci, des jeux au rapport fixe entre les valeurs, comme 1, 2, 4, 8 ([Wikipédia](https://en.wikipedia.org/wiki/Planning_poker)). Ils ont les mêmes grands écarts et une montée plus raide. La même page plaide pour Fibonacci plutôt que le simple doublement : choisissez les puissances de deux pour une raison que votre équipe peut énoncer.

**Valeurs personnalisées.** La salle prend les valeurs que vous lui donnez. Quel que soit votre choix, l’équipe doit avoir la même idée de ce que représente chaque valeur. Atlassian propose un contrôle : reprenez les cinq dernières stories livrées avec la même valeur et demandez-vous si leur effort était comparable ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).

## La carte ? et la carte pause

Mountain Goat Software lit les cartes ainsi ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)) :

- Un point d’interrogation : « je ne comprends pas assez bien pour estimer ».
- Une très grande valeur ou une carte infini : « c’est trop gros pour être estimé utilement maintenant ».
- Une carte café : l’équipe a besoin d’une pause.

Dans la salle, la carte `?` permet de s’abstenir et chaque jeu propose une carte pause. Décidez en équipe de ce que déclenche un `?` : une question de clarification au product owner est une réponse courante.

## Sources

Lu le 2026-11-22.

- [Mountain Goat Software : Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian : story points en suite de Fibonacci](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Atlassian : estimation et story points](https://www.atlassian.com/agile/project-management/estimation)
- [TeamRetro : estimation en tailles de T-shirt](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)
- [Wikipédia : Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
