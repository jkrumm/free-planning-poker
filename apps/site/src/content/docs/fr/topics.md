---
title: "File des sujets"
description: "Saisissez ou collez des sujets, importez un export CSV de votre outil de suivi, réordonnez-les et corrigez les valeurs finales."
published: 2026-12-07
order: 4
feature: topics
questions:
  - question: "Les sujets sont-ils conservés jusqu’à la semaine suivante ?"
    answer: "Oui. La file reste dans la salle."
  - question: "L’application écrit-elle dans mon outil de suivi ?"
    answer: "Non. Emportez le résultat depuis le récapitulatif, en Markdown ou en CSV."
---

Un sujet est ce que l’équipe estime. Une salle fonctionne sans aucun : le tour s’appelle alors **Sujet sans titre**.

La file est dans le panneau **Sujets** : la deuxième icône à droite de la salle, ou la touche T. Sur téléphone, touchez le bouton des personnes en bas à gauche et choisissez l’onglet **Sujets**.

## Ajouter des sujets

- Saisissez un sujet par ligne sous **Nouveaux sujets**. Entrée les ajoute, Maj et Entrée commencent une nouvelle ligne.
- Une ligne commençant par une clé de ticket, comme `SHOP-123 Refonte du paiement`, ou un lien vers un ticket, garde cette référence.
- Déposez l’export CSV de Jira, Linear, GitHub ou Azure DevOps. Le fichier doit avoir une colonne **Title** ou **Summary**, se terminer par `.csv` ou `.tsv` et peser 5 Mo au plus. Vous voyez son contenu avant tout ajout.

La file contient 200 sujets en attente ou en cours d’estimation.

<figure><img src="/docs/img/topics.webp" alt="Cinq sujets dans la file, un terminé avec la valeur finale 5, un ignoré, un en cours d’estimation et deux en file, avec des références de tickets" width="384" height="372" loading="lazy" /></figure>

## Avancer dans la file

**Sujet suivant** prend le prochain en attente. Pour en choisir un autre, utilisez **Estimer ensuite** sur celui-ci. Déplacez un sujet en tirant sa poignée ou avec les flèches.

Ouvrez un sujet avec le crayon pour le renommer, fixer ou corriger sa valeur finale, le déplacer ou le retirer tant qu’il est en file.
