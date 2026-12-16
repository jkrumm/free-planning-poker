---
title: "Planning poker en grand groupe : comment faire à 10 ou 30 ?"
description: "Une salle accueille jusqu’à 30 joueurs. Ce que fait Free Planning Poker avec autant de places, et comment mener la séance sans que le groupe attende une personne."
published: 2026-11-22
figure: agreement
updated: 2026-12-16
questions:
  - question: "Combien de personnes peuvent rejoindre une salle ?"
    answer: "Jusqu’à 30 joueurs. Les spectateurs regardent depuis une bande à côté de la table et ne bloquent jamais une révélation."
  - question: "Faut-il que les 30 personnes votent ?"
    answer: "Pas forcément. Mountain Goat Software indique que les personnes qui feront le travail doivent estimer, et que toute l’équipe participe à la discussion de chaque estimation, même sans carte. Dans la salle, les autres peuvent rejoindre en spectateurs."
  - question: "Que se passe-t-il quand quelqu’un s’absente ?"
    answer: "Une place dont l’onglet du navigateur est masqué depuis 30 secondes est grisée et ne bloque pas la révélation automatique. Une place absente qui a déjà voté garde sa carte face cachée."
  - question: "Table ou grille ?"
    answer: "La salle choisit pour vous. La grille remplace le cercle de places quand la salle compte 25 joueurs ou plus ou que le conteneur fait moins de 700 px de large."
  - question: "Qui appuie sur révéler ?"
    answer: "N’importe qui. Une salle n’a pas de propriétaire, et chaque joueur peut révéler, fixer une valeur et passer à la suite. Convenez avant la séance de qui le fait, en général la personne qui mène la séance."
---

Comment mener une séance de planning poker à 10 ou 30 personnes ? Quand c’est possible, divisez le groupe en équipes d’environ dix au plus et laissez chaque équipe estimer son propre travail. Quand tout le groupe doit estimer ensemble, une salle accueille jusqu’à 30 joueurs, et une personne absente ne retarde pas la révélation automatique.

## Avant d’ouvrir la salle

**Divisez d’abord, si le travail le permet.** Le Scrum Guide décrit une équipe Scrum comme comptant « typically 10 or fewer people » et indique que les petites équipes communiquent mieux et sont plus productives. Une équipe trop grande devrait se réorganiser en plusieurs équipes partageant un même objectif produit, un même product backlog et un même product owner ([Scrum Guide](https://scrumguides.org/scrum-guide.html)). Un groupe de 25 dépasse largement cette taille : envisagez de laisser chaque équipe estimer les éléments qu’elle réalisera.

**Laissez estimer les personnes qui feront le travail.** Mountain Goat Software y voit une pratique bien établie, et ajoute que toute l’équipe devrait participer à la discussion de chaque estimation, même quand un membre ne tient pas de carte ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating)). Le product owner décrit chaque élément et répond aux questions, et ne lève généralement pas de carte. Le Scrum Master mène la séance ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/3-roles-that-need-to-be-involved-in-agile-estimating-with-planning-poker)). Dans une grande salle, cela peut donner quelques porteurs de cartes et beaucoup de spectateurs. La salle le permet : les spectateurs sont placés dans une bande à côté de la table et ne bloquent jamais une révélation.

**Désignez la personne qui révèle.** Une salle n’a pas de propriétaire. Chaque joueur peut révéler, fixer une valeur finale, passer à la suite, modifier les réglages, retirer quelqu’un et verrouiller la salle. La salle garde la règle de la v1, qui suppose une petite équipe qui se fait confiance. Dans un groupe de 30, désignez avant de commencer une seule personne qui révèle.

**Verrouillez la salle si le lien doit circuler.** Une salle peut être verrouillée par un mot de passe. Dès lors, le lien d’invitation contient le mot de passe : qui a le lien entre, et qui n’a que le numéro se voit demander le mot de passe une fois.

## Ce que fait la salle de 10 à 30 places

La disposition suit la largeur du conteneur de la salle. La taille des places diminue à 9 et à 17 joueurs. La grille remplace le cercle de places quand le conteneur fait moins de 700 px de large ou que la salle compte 25 joueurs ou plus. Les places sont réparties selon la longueur d’arc autour du bord de la table, et vous êtes toujours en bas au centre.

La barre du tour indique « 7 sur 9 ont voté ». Après 20 secondes, elle nomme les personnes qui manquent, et chaque joueur peut leur faire signe. Une place dont l’onglet est masqué depuis 30 secondes est grisée et ne bloque pas la révélation automatique. Celle-ci lance un anneau de trois secondes quand la dernière personne active a voté, et chaque joueur peut l’annuler. Comme la révélation automatique ignore les places absentes, une seule personne absente ne bloque jamais les 29 autres.

## Garder le rythme

À 30, il compte encore plus de garder chaque discussion courte. La salle propose un compte à rebours facultatif de 30, 60 ou 120 secondes, sous forme d’anneau sur la barre du tour. Quand il se termine alors que la révélation automatique est désactivée, rien ne se passe. Si elle est activée, il lance le même anneau annulable de trois secondes que le dernier vote.

Quand les cartes diffèrent, écoutez d’abord la plus basse et la plus haute, comme le recommande Mountain Goat Software ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating)). À la fin de la séance, le récapitulatif liste chaque sujet avec sa valeur finale, son écart, son nombre de tours et sa durée, avec la copie en Markdown et l’export en CSV.

## Sources

Lu le 2026-12-09.

- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Mountain Goat Software : pourquoi toute l’équipe devrait participer à l’estimation](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating)
- [Mountain Goat Software : les rôles dans l’estimation au Planning Poker](https://www.mountaingoatsoftware.com/agile/3-roles-that-need-to-be-involved-in-agile-estimating-with-planning-poker)
