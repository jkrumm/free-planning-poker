---
title: "Comment mener une estimation agile à distance ?"
description: "Envoyez les éléments avant, votez en secret, révélez ensemble, écoutez la plus haute et la plus basse, mettez le flou de côté. Le planning poker à distance, pas à pas."
published: 2026-12-09
figure: voting
updated: 2026-12-16
questions:
  - question: "A-t-on encore besoin d’un appel vidéo ?"
    answer: "Oui. La salle montre les cartes et le résultat, pas la conversation. La raison d’une estimation tient à la discussion sur l’écart, et elle demande des voix."
  - question: "Peut-on voter avant la réunion ?"
    answer: "Pas de façon fiable. La salle est faite pour une séance en direct : elle garde une place sans connexion, avec sa carte, pendant deux minutes, puis la libère."
  - question: "Faut-il activer la révélation automatique ?"
    answer: "Laissez-la désactivée au début. Un onglet masqué depuis 30 secondes compte comme absent et ne retarde pas le compte à rebours : quelqu’un qui lit un ticket ailleurs peut rater le vote."
  - question: "Combien de temps doit durer une séance ?"
    answer: "Peu. Atlassian indique que la plupart des équipes ont besoin d’environ 30 minutes pour parcourir l’affinage du backlog. Arrêtez à l’heure réservée et mettez le reste de côté."
---

Comment mener une séance de planning poker à distance ? Partagez les éléments avant l’appel. Votez en secret et révélez tous ensemble. Écoutez d’abord les personnes au vote le plus bas et le plus haut, et mettez de côté ce qui reste flou après trois tours. L’ordre compte plus que l’outil.

## Avant l’appel

**Choisissez les éléments.** Prenez ce sur quoi l’équipe travaillera bientôt, et vérifiez que le product owner peut répondre aux questions sur chacun. Envoyez la liste la veille, pour que personne ne lise un ticket pour la première fois pendant que les autres attendent.

**Réservez un créneau court.** Atlassian indique que la plupart des équipes ont besoin d’environ 30 minutes pour l’affinage du backlog ([Atlassian](https://www.atlassian.com/agile/scrum/backlog-refinement)). Arrêtez à l’heure prévue et mettez le reste de côté.

**Préparez la salle.** Une nouvelle salle se crée en un clic sans compte, et le lien d’invitation est copié quand le navigateur le permet. Une équipe qui revient peut réserver un nom pour la salle, qui y reste attaché six mois après la dernière visite. Une nouvelle salle est ouverte à quiconque a son lien ou son numéro. Verrouillez-la par un mot de passe si des personnes extérieures risquent de tomber sur le numéro. Le lien d’invitation contient alors le mot de passe : ne l’envoyez qu’à l’équipe.

**Chargez les sujets.** Saisissez un sujet par ligne, collez des lignes commençant par une clé de ticket, ou déposez l’export CSV de Jira, Linear, GitHub ou Azure DevOps. La salle contient jusqu’à 200 sujets en attente ou en cours d’estimation.

**Désignez deux personnes.** L’une mène la séance et révèle, l’autre note les hypothèses. Une salle n’a pas de propriétaire : chaque joueur peut révéler, fixer une valeur et passer à la suite.

## À convenir avant le premier élément

| Question | Une réponse praticable |
|-|-|
| Que veut dire une carte `?` ? | « Je ne comprends pas encore l’élément. » Le product owner explique, puis l’équipe revote. |
| Que veut dire la carte pause ? | L’équipe s’arrête cinq minutes. |
| Qu’est-ce qu’une petite story ici ? | Un ou deux éléments terminés dont tout le monde se souvient, pour comparer. |
| Quel jeu ? | Fibonacci, le jeu par défaut de la salle, sauf si l’équipe a une raison d’en changer. |

## Pour chaque élément

1. Le product owner présente un élément.
2. L’équipe pose des questions et convient de ce que « terminé » veut dire.
3. Chaque personne qui fera le travail choisit une carte en secret. La carte `?` permet de s’abstenir.
4. Révélation. Jusque-là, le serveur n’envoie votre carte à aucun autre navigateur.
5. Les personnes au vote le plus bas et le plus haut expliquent leur raisonnement en premier.
6. Fixez une valeur, ou revotez.
7. Après trois tours sans accord, mettez l’élément de côté et notez la question ouverte.

Mountain Goat Software décrit la même boucle. Un à trois tours suffisent en général. Au-delà, l’élément demande à être précisé, découpé ou tranché par le product owner ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). Une équipe n’a pas besoin d’un accord parfait, seulement d’un accord suffisant pour la décision à laquelle sert l’estimation.

Gardez l’élément à l’écran pendant que vous parlez. La salle affiche le sujet dans la barre du tour, et le ticket peut rester dans une deuxième fenêtre.

## Ce qui tourne mal à distance

L’estimation à distance échoue quand les gens font autre chose en même temps, ou quand une personne convainc l’équipe d’un nombre avant que les autres aient réfléchi. Mountain Goat Software demande à la personne qui facilite de laisser de la place au désaccord discret ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). Les cartes cachées font la moitié du travail. L’autre moitié consiste à solliciter par son prénom la personne qui se tait.

**Quelqu’un n’a pas voté.** Après 20 secondes, dès qu’une carte est posée, la barre du tour nomme les personnes qui manquent, et chacun peut leur faire signe.

**Quelqu’un est passé sur un autre onglet.** Masquez l’onglet de la salle pendant 30 secondes et votre place est grisée : vous comptez comme absent. Avec la révélation automatique, le compte à rebours peut démarrer sans votre vote. Laissez-la désactivée si votre équipe lit les tickets dans un autre onglet. Si vous la gardez, choisissez un délai assez long pour que quelqu’un puisse annuler.

**Une connexion tombe.** Un rechargement ou une brève coupure de réseau garde la place et la carte pendant deux minutes. Ensuite, la personne reprend place.

**La moitié de l’équipe est dans un même bureau.** Les configurations mixtes sont le cas difficile. Martin Fowler juge très difficile de rendre efficaces des personnes à distance quand la plupart sont réunies au même endroit. Dans le même article, une équipe « remote-first » n’a pas de sous-groupes réunis ([Martin Fowler](https://martinfowler.com/articles/remote-or-co-located.html)). Faites rejoindre chacun depuis son propre ordinateur avec sa propre caméra, y compris les cinq qui partagent une salle de réunion. Sinon, le bureau peut fixer l’estimation pendant que les personnes à distance regardent.

**L’équipe parle plusieurs langues.** Le lien ne porte aucune langue : chacun lit la salle dans la sienne, anglais, allemand, espagnol, français, chinois simplifié ou portugais du Brésil. Les quatre dernières sont marquées bêta tant qu’une personne qui les parle ne les a pas relues.

**Quelqu’un est sur son téléphone.** La salle y fonctionne aussi. Les cartes sont accessibles d’un seul pouce.

## Fuseaux horaires

Une séance en direct demande une heure où tout le monde est disponible. S’il n’y en a pas, une salle partagée n’y changera rien. Répartissez l’estimation par région, chaque équipe dimensionnant ses propres éléments, ou laissez les développeurs commenter le ticket par écrit et fixez la valeur au prochain créneau commun. Les deux valent mieux qu’une séance où la moitié de l’équipe dort.

## Après l’appel

Le récapitulatif liste chaque sujet avec sa valeur finale, l’écart, le nombre de tours et le temps pris. Copiez-le en Markdown ou exportez-le en CSV et reportez les valeurs dans votre outil de suivi : la salle n’y écrit rien. Les sujets restent dans la salle : un élément mis de côté y sera encore la semaine suivante.

Si les séances traînent, regardez le panneau Statistiques de la salle. Il montre l’écart typique et le temps médian jusqu’à la révélation. Un écart large sur beaucoup d’éléments est une raison de regarder comment les tickets sont écrits.

## Sources

Lu le 2026-12-09.

- [Mountain Goat Software : Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian : affinage du backlog](https://www.atlassian.com/agile/scrum/backlog-refinement)
- [Martin Fowler : travail à distance ou sur site](https://martinfowler.com/articles/remote-or-co-located.html)
