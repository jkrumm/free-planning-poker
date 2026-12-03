---
title: 'A year of planning poker in figures'
description: 'How often teams agree, which cards are played and how long an estimation round takes: aggregate figures from the rounds played on Free Planning Poker.'
published: 2026-12-03
draft: true
---

## Method

Every figure on this page is the answer of one query in the project's public repository, run over the product's own record of revealed rounds. None comes from web analytics, and none describes a single room, team or person.

### Sources

The record has two parts. Rounds played on version 1 were imported as summaries: when the round was revealed, how many votes it held, the lowest, highest and average vote, and how long it took. Rounds played on version 9 are stored with the number of votes on each card.

Version 1 did not record which cards a round held. It did record single estimations, from which the cards played per day are counted, so the card figures are daily totals and are not tied to a round.

### What the figures mean

- **A round** is one reveal. A topic that is voted on again counts as another round.
- **Agreement** means everyone who voted played the same card. It is counted over rounds with at least two votes, because one voter cannot disagree. The live statistics page counts every round, so its consensus rate differs.
- **Duration** runs from the start of the round to the reveal; for version 1 it is the duration version 1 stored. Rounds under one second or over an hour are left out, as a table left open is not a discussion.
- **Weekdays and hours** are those of the reveal in UTC, not the team's local time.

### What is left out

A figure under the minimum shows no number, and neither does the smallest other figure of the same table, so that subtracting from the total reveals neither. For a card, the rooms counted are those the record shows playing it: version 1 kept only the lowest and highest card of a round, so for its rounds the count is lower than the truth.

Custom decks are not counted among the cards, because their labels are the team's own words. Votes with a value that is no card of the deck are not counted as a card. On the day of the switch from version 1 to version 9, the cards version 1 recorded that morning are missing from the card totals.
