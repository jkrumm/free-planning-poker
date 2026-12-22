---
title: "Planning poker : quel jeu de cartes choisir pour votre équipe ?"
description: "Fibonacci, Fibonacci modifiée, tailles de T-shirt, puissances de deux ou vos propres valeurs : à quoi sert chaque jeu de cartes et comment les comparer."
published: 2026-11-22
figure: result
updated: 2026-12-22
draft: false
questions:
  - question: "Par quel jeu une nouvelle équipe devrait-elle commencer ?"
    answer: "Par Fibonacci, le jeu par défaut de la salle. Changez de jeu quand le travail le demande, par exemple pour des tailles de T-shirt lors d’un premier passage rapide sur un backlog."
  - question: "Pourquoi ne pas utiliser tous les nombres de 1 à 13 ?"
    answer: "Parce que l’équipe débat alors de petits écarts sans importance pour la planification. Atlassian présente les intervalles des nombres de Fibonacci comme le remède : le choix se fait entre 5 et 8, ce qui garde l’équipe sur la vue d’ensemble."
  - question: "Une équipe peut-elle passer des tailles de T-shirt aux nombres ?"
    answer: "Oui. Dans la salle, chaque carte porte un nombre derrière son libellé, et les tailles correspondent aux nombres de Fibonacci, si bien que l’historique et les statistiques se comparent d’un jeu à l’autre. Prenez ce nombre pour une fourchette approximative et revotez avec des nombres sur les stories auxquelles vous allez vous engager."
  - question: "Que signifie la carte ? ?"
    answer: "Dans la salle, c’est une abstention. Mettez-vous d’accord sur un seul sens avant le premier tour : voyez la section sur la carte ? et la carte pause."
  - question: "Une équipe peut-elle utiliser ses propres valeurs ?"
    answer: "Oui, la salle accepte des valeurs personnalisées. Gardez la liste courte et assurez-vous que chacun sache ce que représentent la plus petite et la plus grande valeur."
---

Avec quel jeu votre équipe devrait-elle estimer ? Utilisez [Fibonacci](/glossary/fibonacci-sequence) tant que vous n’avez pas de raison d’en changer. Prenez des [tailles de T-shirt](/glossary/t-shirt-sizing) pour un passage rapide sur un travail que personne n’a dimensionné, et passez aux nombres pour les stories auxquelles vous allez vous engager.

## Les jeux de la salle

| Jeu | Ce que c’est |
|-|-|
| Fibonacci | Le jeu par défaut |
| Fibonacci modifiée | Une variante de Fibonacci |
| Tailles de T-shirt | Des tailles à la place des nombres |
| Puissances de deux | Chaque valeur est le double de la précédente |
| Personnalisé | Les valeurs choisies par l’équipe |

Chaque jeu a une carte `?` et une carte pause. Chaque carte porte aussi un nombre, et les tailles de T-shirt correspondent aux nombres de Fibonacci, si bien que l’historique se compare d’un jeu à l’autre. À la révélation, la distance entre deux cartes se mesure en positions dans le jeu : le consensus fonctionne donc de la même façon pour les tailles et pour les nombres.

## Quel jeu pour quel travail

**Fibonacci.** Les intervalles grandissent comme l’incertitude : 1 et 2 sont proches, 13 et 21 sont éloignés. Sans 6 ni 7, personne ne débat de cet écart ([Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)). Doubler simplement annoncerait trop de précision ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)).

**Fibonacci modifiée.** Une version courante donne 0, 1, 2, 3, 5, 8, 13, 20, 40 et 100 ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). Au-delà de 13, les valeurs sont arrondies, car une grosse story ne peut pas être estimée aussi précisément ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)). Utilisez-la quand la séance comporte de grosses stories.

**Tailles de T-shirt.** Elles servent à la forme et à la vitesse, pas à l’engagement de sprint ([TeamRetro](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)). Prenez-les pour un backlog non dimensionné, une feuille de route ou un premier passage sur des stories clairement trop grosses. Convenez d’abord d’une petite et d’une grande référence. Les tailles ne s’additionnent pas : réestimez avec des nombres les stories proches si vous voulez une [vélocité](/glossary/velocity).

**Puissances de deux.** Wikipedia cite des jeux comme 1, 2, 4, 8 à côté de Fibonacci ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)). Ils montent plus vite. Choisissez-les pour une raison que votre équipe sait formuler.

**Valeurs personnalisées.** Tout le monde doit avoir la même idée de ce que représente chaque valeur. Pour le vérifier, reprenez les cinq dernières stories livrées avec une même valeur et discutez de la similitude de leur effort ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).

## La carte ? et la carte pause

La carte `?` signifie « je ne comprends pas assez pour estimer ». Dans la salle, c’est une abstention. Une carte café signifie que l’équipe a besoin d’une pause. Décidez avant le premier tour ce que déclenche un `?` : une question de clarification au product owner est une réponse courante. Une valeur très grande dit que la story est trop grosse pour être estimée, découpez-la donc ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

Choisissez un jeu pour la prochaine séance et gardez-le jusqu’à ce qu’une vraie story n’y entre pas.

## Sources

Consultées le 2026-12-22.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [TeamRetro: T-shirt sizing](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
