---
title: "Planning poker cards: decks and values"
heading: Which planning poker cards should a team use?
description: "Fibonacci, modified Fibonacci, T-shirt sizes, powers of two or your own cards: what each planning poker deck is for and how they relate."
published: 2026-11-22
figure: result
updated: 2026-12-22
draft: false
questions:
  - question: Which deck should a new team start with?
    answer: "Fibonacci, the default in the room. Change the deck when the work asks for it, for example to T-shirt sizes for a first rough pass over a backlog."
  - question: Why not use every number from 1 to 13?
    answer: "Because the team then argues about small differences that do not matter for planning. Atlassian describes the gaps of the Fibonacci numbers as the remedy: the choice is between 5 and 8, which keeps the team on the bigger picture."
  - question: Can a team switch from T-shirt sizes to numbers?
    answer: "Yes. In the room every card carries a number behind its label, and T-shirt sizes map onto the Fibonacci numbers, so history and statistics compare across decks. Treat the mapped number as a rough band, and vote again with numbers on the stories you are about to commit to."
  - question: What does the ? card mean?
    answer: "In the room it abstains. Agree on one meaning with your team before the first round: see the section on the ? and the break card."
  - question: Can a team use its own values?
    answer: "Yes, the room supports custom values. Keep the list short and make sure everyone can say what the smallest and the largest value stand for."
---

Which deck should your team estimate with? Use [Fibonacci](/glossary/fibonacci-sequence) until you have a reason to change. Use [T-shirt sizes](/glossary/t-shirt-sizing) for a rough pass over work nobody has sized, and switch to numbers for the stories you are about to commit to.

## The decks in the room

| Deck | What it is |
|-|-|
| Fibonacci | The default |
| Modified Fibonacci | A variation on Fibonacci |
| T-shirt | Sizes instead of numbers |
| Powers of two | Each value twice the one before |
| Custom | Values the team sets |

Every deck has a `?` card and a break card. Every card also carries a number, and T-shirt sizes map onto the Fibonacci numbers, so history compares across decks. The reveal measures the distance between two cards in deck positions, so consensus works the same for sizes and numbers.

Playing around a table? [Print the cards](/guides/printable-cards).

## Which deck for which work

**Fibonacci.** The gaps grow as the uncertainty does: 1 and 2 are close, 13 and 21 are far apart. Without a 6 or a 7, nobody argues about that difference ([Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)). Plain doubling would claim too much precision ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)).

**Modified Fibonacci.** A typical version reads 0, 1, 2, 3, 5, 8, 13, 20, 40 and 100 ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). Past 13 the values are rounded, because a large story cannot be estimated that precisely ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)). Use it when large stories are part of the session.

**T-shirt sizes.** They are for shape and speed, not for sprint commitment ([TeamRetro](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)). Reach for them for an unsized backlog, a roadmap or a first pass for stories that are clearly too big. Agree on a small and a large reference first. Sizes do not add up, so re-estimate near-term stories with numbers if you want [velocity](/glossary/velocity).

**Powers of two.** Wikipedia lists decks such as 1, 2, 4, 8 next to Fibonacci ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)). They climb faster. Choose them for a reason your team can state.

**Custom values.** Everyone needs the same idea of what each value stands for. To check, pull up the last five stories delivered with one value and discuss whether their effort was similar ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).

## The ? and the break card

The `?` card means "I do not understand this well enough to estimate". In the room it abstains. A coffee card means the team needs a break. Decide before the first round what a `?` triggers: a clarifying question to the product owner is a common answer. A very large value says the story is too big to estimate, so split it ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

Pick one deck for the next session and keep it until a real story does not fit it.

## Sources

Read on 2026-12-22.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [TeamRetro: T-shirt sizing](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
