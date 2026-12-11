---
title: Should your team estimate in story points or in hours?
description: "Size the backlog in story points, quote fixed dates and billable work in hours, and never convert one into the other at a fixed rate. Why, and what to do instead."
published: 2026-12-09
figure: result
updated: 2026-12-09
draft: false
questions:
  - question: Can story points be converted into hours?
    answer: "Not at a fixed rate. Mountain Goat Software calls equating a point to a set number of hours a bad idea, because the estimate then depends on who does the work. To get a date, divide the remaining points by the points the team finishes per sprint."
  - question: Does Scrum require story points?
    answer: "No. The Scrum Guide of 2020 does not mention them. It says the developers who will be doing the work are responsible for the sizing, and leaves the unit to the team."
  - question: Can two teams compare their velocity?
    answer: "No. Every team calibrates its own scale, so a 5 in one team is not a 5 in another. A team's velocity only says something about that team."
  - question: Can the room estimate in hours?
    answer: "Yes. Set a custom deck with the hour values your team uses. Each card is a number, or a short name with its number, such as 1d=8."
---

Should your team estimate in story points or in hours? Size the backlog and plan sprints in story points. Use hours where money or a date hangs on the answer: a billable ticket, a fixed-price quote, a launch. Do not convert one into the other at a fixed rate.

## The difference

| | Story points | Hours |
|-|-|-|
| The question | How big is this next to that? | How long will this take? |
| Depends on | The team's shared scale | The person doing the work |
| Meetings and interruptions | Absorbed into velocity over time | Often left out |
| Fits | Sprint planning and backlog order | Fixed deadlines, budgets, billable work |

The table follows [Atlassian's comparison](https://www.atlassian.com/agile/project-management/estimation).

## A story point is effort, not a clock

Mountain Goat Software defines story points as a unit for the overall effort needed to fully implement a backlog item. Three things go into that effort: the amount of work, its complexity, and the risk or uncertainty in it ([Mountain Goat Software](https://www.mountaingoatsoftware.com/blog/what-are-story-points)).

Points are not detached from time. The same page says effort is a question of time, of how long something will take to finish. What a point is not is a *fixed* number of hours. Only the ratios matter: a story of 2 is twice the effort of a story of 1, whoever picks it up.

That is what makes the conversation work. A senior developer and a newcomer can argue for ever about how many hours a task takes, because it takes them different amounts of time. They can still agree that it is about twice as big as the login form they both know.

## Why a conversion rate breaks it

"One point is eight hours" sounds like a harmless convenience. Mountain Goat Software calls it a mistake: for a fast developer a point might be 2 hours, for a junior 8, and for the team as a whole 3.2 ([Mountain Goat Software](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)). Once a point equals a number of hours, the estimate depends on who does the work again, and the points are only hours with extra rounding.

It also invites arithmetic that the numbers cannot carry. A manager adds up points, multiplies by the rate and writes a date into a plan. The relation between points and hours is a spread of values, not one factor.

## Scrum does not ask for either

The [Scrum Guide](https://scrumguides.org/scrum-guide.html) does not mention story points. It says that the developers who will be doing the work are responsible for the sizing. It also describes breaking selected items into work items of one day or less during Sprint Planning. That is a way to plan the work, not a rule about the unit you estimate the backlog in.

## When hours are the better unit

- **Somebody pays by the hour.** A client who is billed for time wants time.
- **The date is fixed.** Atlassian names budgets, client contracts and fixed-date launches as cases that usually call for time-based estimates, at a different level from sprint-by-sprint sizing ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).
- **One person does the work.** An estimate in points exists to bridge different speeds. With one developer there is nothing to bridge.

If nearly every item takes under a day, skip the estimate and count the items you finish per week.

## Getting a date out of points

Hours are tempting because they look like a date. Points give you one through velocity, the points a team finishes in a sprint.

Say 120 points are left and the last three sprints finished 28, 34 and 31. The average is 31, which puts you at about four sprints. The honest answer is a range: 3.5 sprints at the best rate and 4.3 at the worst, so "four to five". Meetings and interruptions are already in that number, because velocity is what got finished despite them.

It only works for a team whose scale is stable. Change the people or the reference stories, and measure velocity again before you quote a date.

## The objection worth hearing

Ron Jeffries writes that he may have invented story points, and that if he did, he is sorry now. In XP, teams first estimated stories in time, then in "ideal days" that took about three real days each, and then called those days points. He deplores their misuse: predicting "when we'll be done" with them is at best weak, and comparing teams by velocity is harmful. His advice is to drop estimates that provide no value to the team ([Ron Jeffries](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)).

Take that as the test. If your team can name a decision that changed because of a point value, keep the points. If not, the unit is not your problem.

## Moving a team from hours to points

1. Pick two or three finished stories that everyone remembers. Call the small one a 2 and the large one an 8.
2. Estimate new stories against those, not against a clock. "Bigger than the login form?" is the question.
3. Do not publish a conversion table. People will use it.
4. Keep the velocity for a few sprints before you promise anything with it.
5. Let hours stay where they are due: contracts, billing, a launch plan.

## In Free Planning Poker

The room's default deck is Fibonacci, with modified Fibonacci, T-shirt sizes and powers of two beside it. If your team estimates in hours, set a custom deck, such as `1 2 4 8 16 24 40`. A custom deck takes up to 20 cards, each a number or a short name with its number.

Every card has a number behind it, and the room measures how far apart two votes are in positions of the deck, not in the numbers. Consensus and near consensus work the same whether the cards say hours, points or sizes.

The room does not compute velocity and does not convert units. At the end, the summary lists each topic with its final value, to copy as Markdown or export as CSV and put into your tracker.

## Sources

Read on 2026-12-09.

- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [Mountain Goat Software: Don't equate story points to hours](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
