---
title: "Connexion et erreurs"
description: "Ce qui se passe quand le réseau tombe ou que le serveur redémarre, et ce que signifie chaque statut de la barre du haut."
published: 2026-12-07
order: 14
feature: errors
questions:
  - question: "L’action n’a pas abouti. Que faire ?"
    answer: "Réessayez l’action. Si cela se répète, rechargez la page."
---

Un rechargement ou une brève coupure de réseau ne vous fait pas perdre votre place. La salle se reconnecte seule et garde une place sans connexion, avec sa carte, pendant deux minutes.

<figure><img src="/docs/img/reconnecting.webp" alt="Une salle qui a perdu sa connexion : un bandeau indique Connexion perdue, votre place et votre vote sont conservés, et la barre du haut affiche Reconnexion" width="1280" height="660" loading="lazy" /></figure>

| Statut | Que faire |
|-|-|
| **En direct** | Rien |
| **Connexion** | Patientez un instant ; si cela dure, voyez plus bas |
| **Reconnexion** | Patientez : votre place et votre vote sont conservés, et une carte marquée **Pas encore envoyé** est envoyée quand la connexion revient |
| **Redémarrage** | Patientez : le serveur se met à jour |
| **Pas à jour** | Choisissez **Recharger la page** |
| **Verrouillée** | Saisissez le mot de passe ou ouvrez le lien d’invitation |
| **Retiré** | Quelqu’un vous a retiré : **Reprendre place** |
| **Pas de place** | Vous avez été absent plus longtemps que la salle ne garde une place : **Reprendre place** |

## Si l’état reste sur Connexion

Si la barre du haut reste sur **Connexion**, essayez ces étapes dans l’ordre.

1. Rechargez la page.
2. Essayez un autre réseau, par exemple le partage de connexion de votre téléphone.
3. Si la salle s’ouvre ainsi, votre premier réseau bloque les WebSockets, la connexion en direct dont une salle a besoin. Demandez à votre service informatique d’autoriser les connexions WebSocket vers free-planning-poker.com.

## Rapports d’erreur

Quand la page rencontre une erreur, elle la signale au serveur. Un rapport ne contient ni nom, ni vote, ni salle, ni sujet, ni mot de passe. Plus de détails dans les [informations sur la vie privée](/privacy).
