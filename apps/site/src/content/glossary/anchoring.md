---
title: Anchoring bias in estimation
heading: Anchoring
description: "Anchoring is the bias in which the first number a group hears pulls later estimates toward it; planning poker hides the cards to avoid it."
published: 2026-11-22
figure: voting
updated: 2026-12-09
draft: false
guide: large-rooms
related: [planning-poker, re-vote]
---

Anchoring is the bias in which a number heard early pulls later estimates towards it, even when it has little to do with the question. Amos Tversky and Daniel Kahneman described it in 1974. In one of their studies, people watched a wheel of fortune stop on 10 or on 65 and then guessed the share of African countries in the United Nations. The group that saw 10 guessed 25% on average, the group that saw 65 guessed 45%.

Estimation meetings are full of such numbers. Someone says "that's a quick one, maybe a 3", and everyone else now weighs their own answer against 3. Planning poker avoids it by having each person choose a card in private and reveal at the same time, so each estimate is formed before anyone else's is visible. The same goes for the talk before the vote: ask about scope and risk, and mention no size.

## Example

A team looks at a story to add card payments. If the most senior developer opens with "about a 5", the others tend to land near 5. With hidden cards the same five people show 3, 5, 5, 8 and 13. The 13 belongs to someone who knows the payment provider needs a new webhook, and that comes out before it costs a sprint.

## In the room

Free Planning Poker keeps every vote on the server until the reveal. Until then the other seats see only that you have voted, so no value reaches another browser early, not even in the network tab. A room with automatic reveal turns the cards after a short countdown once the last player has voted.

## Sources

Read on 2026-12-09.

- [Wikipedia: Anchoring effect](https://en.wikipedia.org/wiki/Anchoring_effect)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/planning-poker)
