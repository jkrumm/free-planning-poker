---
title: "Effet d’ancrage : définition et exemple"
term: "Ancrage"
heading: "L’effet d’ancrage dans les estimations"
description: "L’ancrage est le biais par lequel le premier nombre entendu oriente les estimations suivantes. Le planning poker cache les cartes pour l’éviter."
published: 2026-11-22
figure: voting
updated: 2026-12-16
guide: large-rooms
related: [planning-poker, re-vote]
---

L’ancrage est le biais par lequel un nombre entendu tôt tire les estimations suivantes vers lui, même quand il n’a guère de rapport avec la question. Amos Tversky et Daniel Kahneman l’ont décrit en 1974. Dans l’une de leurs études, des personnes regardaient une roue de la fortune s’arrêter sur 10 ou sur 65, puis devinaient la part des pays africains aux Nations unies. Le groupe qui avait vu 10 répondait 25 % en moyenne, celui qui avait vu 65 répondait 45 %.

Les réunions d’estimation regorgent de tels nombres. Quelqu’un dit « c’est vite fait, un 3 peut-être », et chacun pèse désormais sa réponse par rapport à 3. Le planning poker l’évite : chaque personne choisit sa carte en privé et toutes sont révélées en même temps, si bien que chaque estimation se forme avant qu’on voie celle des autres. Il en va de même pour la discussion avant le vote : parlez du périmètre et des risques, et n’annoncez aucun chiffre.

## Exemple

Une équipe regarde une story pour ajouter le paiement par carte. Si la personne la plus expérimentée commence par « un 5 environ », les autres ont tendance à se placer près de 5. Avec des cartes cachées, les cinq mêmes personnes montrent 3, 5, 5, 8 et 13. Le 13 vient de quelqu’un qui sait que le prestataire de paiement exige un nouveau webhook, et cela ressort avant de coûter un sprint.

## Dans la salle

Free Planning Poker garde chaque vote sur le serveur jusqu’à la révélation. Jusque-là, les autres places voient seulement que vous avez voté : aucune valeur n’atteint un autre navigateur à l’avance, pas même dans l’onglet réseau. Une salle avec révélation automatique retourne les cartes après un court compte à rebours, une fois que la dernière personne a voté.

## Sources

Lu le 2026-12-09.

- [Wikipédia : effet d’ancrage](https://en.wikipedia.org/wiki/Anchoring_effect)
- [Wikipédia : Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
- [Mountain Goat Software : Planning Poker](https://www.mountaingoatsoftware.com/agile/planning-poker)
