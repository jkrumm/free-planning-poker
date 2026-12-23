---
title: "Estimation agile à distance : la méthode"
heading: "Comment mener une estimation agile à distance ?"
description: "Préparer les éléments, voter en secret, révéler ensemble, écouter les extrêmes : le poker planning à distance pas à pas."
published: 2026-12-09
figure: voting
updated: 2026-12-22
questions:
  - question: "A-t-on encore besoin d’un appel vidéo ?"
    answer: "Oui. La salle montre les cartes et le résultat, pas la conversation. Tout l’intérêt d’une estimation est la discussion sur l’écart, et celle-ci se fait de vive voix."
  - question: "Peut-on voter avant la réunion ?"
    answer: "Pas de façon fiable. La salle est faite pour une séance en direct : quand une personne est déconnectée, sa place et sa carte sont conservées pendant deux minutes, puis la place est libérée."
  - question: "Faut-il activer la révélation automatique ?"
    answer: "Laissez-la désactivée au début. Un onglet masqué depuis 30 secondes compte comme absent et ne retarde pas le compte à rebours : quelqu’un qui lit un ticket ailleurs peut rater le vote."
  - question: "Combien de temps doit durer une séance ?"
    answer: "Peu, avec une durée fixée à l’avance. Atlassian conseille deux heures pour la première séance d’affinage et une heure pour chacune des suivantes. Arrêtez à l’heure réservée et mettez le reste de côté."
---

Comment mener un [planning poker](/glossary/planning-poker) à distance ? Partagez les stories avant l’appel. Votez en secret et révélez tous ensemble. Écoutez d’abord les personnes qui ont voté le plus bas et le plus haut, et mettez de côté ce qui reste flou après un second vote.

## Avant l’appel

**Choisissez les stories.** Prenez ce sur quoi l’équipe travaillera bientôt, vérifiez que le product owner peut répondre aux questions sur chacune et envoyez la liste la veille.

**Réservez un créneau à durée fixe.** Une heure suffit après la première [séance d’affinage](/glossary/backlog-refinement), qui peut en demander deux ([Atlassian](https://www.atlassian.com/agile/scrum/backlog-refinement)). Arrêtez à l’heure réservée et mettez le reste de côté.

**Préparez la salle.** Une nouvelle salle ne demande aucun compte. Une équipe qui revient peut réserver un nom, qui reste attaché à la salle pendant six mois après la dernière visite. Quiconque a le lien ou le numéro peut entrer : verrouillez donc la salle avec un mot de passe si des personnes extérieures risquent de la trouver, et n’envoyez ce lien d’invitation qu’à l’équipe.

**Chargez les sujets.** Saisissez un sujet par ligne, collez des lignes commençant par une clé de ticket, ou déposez l’export CSV de Jira, Linear, GitHub ou Azure DevOps. La salle contient jusqu’à 200 sujets ouverts.

**Désignez deux personnes.** L’une mène la séance et révèle, l’autre note les hypothèses.

## À convenir avant de commencer

| Question | Réponse possible |
|-|-|
| Que veut dire une carte `?` ? | « Je ne comprends pas encore la story. » Le product owner explique, puis l’équipe revote. |
| Que veut dire la carte pause ? | L’équipe s’arrête cinq minutes. |
| Qu’est-ce qu’une petite story ici ? | Une ou deux stories terminées dont tout le monde se souvient. |
| Quel jeu ? | Fibonacci, sauf si l’équipe a une raison d’en changer. |

## Pour chaque story

1. Le product owner présente une story.
2. L’équipe pose des questions et convient de ce que « terminé » veut dire.
3. Chaque personne qui fera le travail choisit une carte en secret.
4. Révélation. Jusque-là, le serveur n’envoie votre carte à aucun autre navigateur.
5. Les personnes qui ont voté le plus bas et le plus haut s’expliquent en premier.
6. Décidez d’une valeur, ou revotez.
7. Toujours pas d’accord ? Mettez la story de côté et notez la question ouverte.

Visez un accord suffisant pour la décision que l’estimation doit éclairer, pas des cartes identiques. La salle affiche le sujet dans la barre du tour, et le ticket peut rester dans une deuxième fenêtre.

## Ce qui tourne mal à distance

On fait autre chose en même temps, ou une personne impose un nombre avant que les autres aient réfléchi. Les cartes cachées règlent la moitié du problème. L’autre moitié consiste à laisser de la place au désaccord discret ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)) : interrogez la personne qui se tait en l’appelant par son nom.

**Quelqu’un n’a pas voté.** La carte des votes à côté de la table nomme les personnes qui manquent. Après 20 secondes, dès qu’une carte est posée, chacun peut leur faire signe.

**Quelqu’un est passé à un autre onglet.** Un onglet masqué depuis 30 secondes compte comme absent, et la révélation automatique peut démarrer sans ce vote. Laissez-la désactivée si votre équipe lit les tickets dans un autre onglet.

**Une connexion tombe.** Après un rechargement ou une brève coupure de réseau, la place et la carte sont conservées pendant deux minutes.

**La moitié de l’équipe est dans un même bureau.** Il est très difficile de rendre efficaces des personnes à distance quand la plupart sont réunies au même endroit ([Martin Fowler](https://martinfowler.com/articles/remote-or-co-located.html)). Demandez à chacun de se connecter depuis son propre ordinateur, avec sa caméra, même aux cinq personnes qui partagent une salle de réunion.

**L’équipe parle plusieurs langues.** Chacun lit la salle dans la sienne : anglais, allemand, espagnol, français, chinois simplifié ou portugais du Brésil. Les quatre dernières sont marquées bêta tant qu’une personne qui les parle ne les a pas relues.

**Quelqu’un est sur son téléphone.** La salle y fonctionne aussi.

## Fuseaux horaires

Une séance en direct demande une heure où tout le monde est disponible. S’il n’y en a pas, répartissez l’estimation par région, chaque équipe estimant ses propres stories, ou laissez les développeurs commenter le ticket par écrit et tranchez au prochain créneau commun.

## Après l’appel

Le récapitulatif liste chaque sujet avec sa valeur, son [écart](/glossary/spread), ses tours et sa durée. Copiez-le en Markdown ou exportez-le en CSV vers votre outil de suivi : la salle n’y écrit rien. Les sujets restent dans la salle : une story mise de côté y sera encore la semaine suivante.

Si les séances traînent, regardez l’écart typique et le temps médian jusqu’à la révélation dans le panneau Statistiques de la salle. Un grand écart sur beaucoup de stories met en cause la rédaction des tickets, pas l’appel.

## Sources

Sources consultées le 2026-12-22.

- [Mountain Goat Software : Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian : affinage du backlog](https://www.atlassian.com/agile/scrum/backlog-refinement)
- [Martin Fowler : travail à distance ou sur site](https://martinfowler.com/articles/remote-or-co-located.html)
