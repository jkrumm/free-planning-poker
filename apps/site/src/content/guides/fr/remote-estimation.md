---
title: "Comment mener une estimation agile à distance ?"
description: "Envoyez les stories avant, votez en secret, révélez ensemble, écoutez la plus haute et la plus basse, mettez le flou de côté. Le planning poker à distance, pas à pas."
published: 2026-12-09
figure: voting
updated: 2026-12-22
draft: false
questions:
  - question: "Avons-nous encore besoin d’un appel vidéo ?"
    answer: "Oui. La salle montre les cartes et le résultat, pas la conversation. La raison d’être d’une estimation est la discussion sur l’écart, et elle demande des voix."
  - question: "Peut-on voter avant la réunion ?"
    answer: "Pas de façon fiable. La salle est faite pour une séance en direct : elle garde une place sans connexion, avec sa carte, pendant deux minutes, puis la libère."
  - question: "Faut-il activer la révélation automatique ?"
    answer: "Laissez-la désactivée au début. Un onglet masqué depuis 30 secondes compte comme absent et ne retient pas le compte à rebours : quelqu’un qui lit un ticket ailleurs peut manquer le vote."
  - question: "Combien de temps doit durer une séance ?"
    answer: "Peu, et avec une durée fixée. Atlassian suggère deux heures pour une première séance de raffinement et une heure pour chacune des suivantes. Arrêtez à l’heure réservée et mettez le reste de côté."
---

Comment mener une séance de [planning poker](/glossary/planning-poker) à distance ? Partagez les stories avant l’appel. Votez en secret et révélez en même temps. Écoutez d’abord la voix la plus basse et la plus haute, et mettez de côté ce qui reste flou après un second vote.

## Avant l’appel

**Choisissez les stories.** Prenez ce sur quoi l’équipe travaillera bientôt, assurez-vous que le product owner peut répondre aux questions sur chacune, et envoyez la liste la veille.

**Réservez un créneau fixe.** Une heure suffit après la première [séance de raffinement](/glossary/backlog-refinement), qui peut en demander deux ([Atlassian](https://www.atlassian.com/agile/scrum/backlog-refinement)). Arrêtez à l’heure réservée et mettez le reste de côté.

**Préparez la salle.** Une nouvelle salle ne demande aucun compte. Une équipe qui revient peut réserver un nom, qui lui reste acquis six mois après la dernière visite. Toute personne ayant le lien ou le numéro peut entrer : verrouillez la salle avec un mot de passe si des inconnus pouvaient la trouver, et envoyez ce lien d’invitation à la seule équipe.

**Chargez les sujets.** Saisissez-en un par ligne, collez des lignes qui commencent par une clé de ticket, ou déposez un export CSV de Jira, Linear, GitHub ou Azure DevOps. La salle contient jusqu’à 200 sujets ouverts.

**Désignez deux personnes.** L’une anime la séance et appuie sur révéler, l’autre note les hypothèses.

## À convenir avant le premier sujet

| Question | Une réponse praticable |
|-|-|
| Que signifie une carte `?` ? | « Je ne comprends pas encore la story. » Le product owner explique, puis l’équipe revote. |
| Que signifie la carte pause ? | L’équipe s’arrête cinq minutes. |
| Qu’est-ce qu’une petite story ici ? | Une ou deux stories terminées dont tout le monde se souvient. |
| Quel jeu ? | Fibonacci, sauf si l’équipe a une raison d’en changer. |

## Pour chaque story

1. Le product owner présente une story.
2. L’équipe pose des questions et convient de ce que veut dire « terminé ».
3. Tous ceux qui feront le travail choisissent une carte en secret.
4. Révélez. Jusque-là, le serveur n’envoie votre carte à aucun autre navigateur.
5. Les voix la plus basse et la plus haute expliquent en premier.
6. Décidez une valeur, ou revotez.
7. Toujours en désaccord ? Mettez la story de côté et écrivez la question ouverte.

Visez assez d’accord pour prendre la décision que sert l’estimation, pas des cartes identiques. La salle affiche le sujet dans la barre du tour, et le ticket peut rester dans une seconde fenêtre.

## Ce qui tourne mal à distance

Les gens font autre chose en même temps, ou une personne convainc l’équipe d’un nombre avant que les autres aient réfléchi. Les cartes cachées règlent la moitié du problème. L’autre moitié consiste à laisser de la place au désaccord discret ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)) : interrogez la personne silencieuse par son nom.

**Quelqu’un n’a pas voté.** La carte des votes à côté de la table nomme les absents. Après 20 secondes, dès qu’une carte est posée, chacun peut leur faire signe.

**Quelqu’un a changé d’onglet.** Un onglet masqué depuis 30 secondes compte comme absent, et la révélation automatique peut démarrer sans ce vote. Laissez-la désactivée si votre équipe lit les tickets dans un autre onglet.

**Une connexion tombe.** Un rechargement ou une brève coupure réseau conserve la place et la carte pendant deux minutes.

**La moitié de l’équipe est au bureau.** Il est très difficile de rendre efficaces les personnes à distance quand la plupart sont réunies au même endroit ([Martin Fowler](https://martinfowler.com/articles/remote-or-co-located.html)). Que chacun se connecte depuis son propre ordinateur et sa caméra, y compris les cinq qui partagent une salle de réunion.

**L’équipe parle plusieurs langues.** Chaque personne lit la salle dans la sienne : anglais, allemand, espagnol, français, chinois simplifié ou portugais du Brésil. Les quatre dernières sont marquées bêta tant qu’un locuteur natif ne les a pas relues.

**Quelqu’un est sur son téléphone.** La salle y fonctionne aussi.

## Fuseaux horaires

Une séance en direct demande une heure qui convienne à tous. S’il n’y en a pas, répartissez l’estimation par région, chaque équipe dimensionnant ses propres stories, ou laissez les développeurs commenter le ticket par écrit et décidez au prochain créneau commun.

## Après l’appel

Le récapitulatif liste chaque sujet avec sa valeur, son [écart](/glossary/spread), ses tours et sa durée. Copiez-le en Markdown ou exportez-le en CSV vers votre outil de suivi : la salle n’y écrit rien. Les sujets restent dans la salle : une story mise de côté y sera encore la semaine prochaine.

Si les séances traînent, regardez dans les statistiques de la salle l’écart typique et le temps médian jusqu’à la révélation. Un grand écart sur de nombreuses stories met en cause la rédaction des tickets, pas l’appel.

## Sources

Consultées le 2026-12-22.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Backlog refinement](https://www.atlassian.com/agile/scrum/backlog-refinement)
- [Martin Fowler: Remote versus co-located work](https://martinfowler.com/articles/remote-or-co-located.html)
