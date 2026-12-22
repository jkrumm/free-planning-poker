---
title: Story points vs hours
description: "Size the backlog in story points, quote fixed dates and billable work in hours, and never convert one into the other at a fixed rate. Why, and what to do instead."
published: 2026-12-09
figure: result
updated: 2026-12-22
draft: false
questions:
  - question: Can story points be converted into hours?
    answer: "Not at a fixed rate, because the estimate then depends on who does the work. To get a date, divide the remaining points by the points the team finishes per sprint."
  - question: Does Scrum require story points?
    answer: "No. The Scrum Guide of 2020 does not mention them. It says the developers who will be doing the work are responsible for the sizing, and leaves the unit to the team."
  - question: Can two teams compare their velocity?
    answer: "No. Every team calibrates its own scale, so a 5 in one team is not a 5 in another. A team's velocity only says something about that team."
  - question: Can the room estimate in hours?
    answer: "Yes. Set a custom deck with the hour values your team uses. Each card is a number, or a short name with its number, such as 1d=8."
---

[Story points](/glossary/story-points) or hours? Size the backlog in story points. Use hours for a task one person will finish this week, and wherever money or a fixed date hangs on the answer. Never convert one into the other at a fixed rate.

## The difference

| | Story points | Hours |
|-|-|-|
| The question | How big is this next to that? | How long will this take? |
| Depends on | The team's shared scale | The person doing the work |
| Interruptions | Absorbed into [velocity](/glossary/velocity) over time | Often left out |
| Fits | [Sprint planning](/glossary/sprint-planning) and backlog order | Deadlines, budgets, billable work |

The table follows [Atlassian's comparison](https://www.atlassian.com/agile/project-management/estimation).

## Points are a size the team shares

A story point stands for the effort to finish a backlog item: the amount of work, its complexity and the risk in it ([Mountain Goat Software](https://www.mountaingoatsoftware.com/blog/what-are-story-points)). Effort still takes time. What a point is not is a fixed number of hours. Only the ratios matter: a 2 is twice the effort of a 1, whoever picks it up.

Take two invented developers who size three stories. The newer one needs more hours for each.

| Story | Ana, hours | Ben, hours | Team, points |
|-|-|-|-|
| Login form | 4 | 10 | 1 |
| Password reset | 8 | 20 | 2 |
| Single sign-on | 20 | 50 | 5 |

Their hours never match. Their ranking does: a reset is twice the login form, and single sign-on five times it. That ranking is what a team can vote on.

Points are not more accurate. In a 2022 experiment, 102 professional developers were randomly assigned to estimate the same tasks in points or in work-hours. The points were less accurate and took longer to produce ([Jørgensen and Escott](https://dl.acm.org/doi/abs/10.1016/j.infsof.2021.106782)). Their use is that the team can state one size together.

## Hours belong inside a story

Once a story is sized, the person who takes it can split it into tasks and plan them in hours for the week. That plan checks that the story fits the sprint. Nobody sums it into a story total or divides it into points. If the tasks add up to two weeks, the story is too big.

## Why a conversion rate breaks it

"One point is eight hours" sounds harmless. For a fast developer a point might be 2 hours, for a junior 8 ([Don't equate story points to hours](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)). A fixed rate makes the estimate depend on who does the work again, and a manager will multiply it into a date.

## Dates come from your history

Points become a date through velocity, the points a team finishes in a sprint. Divide what is left by your fastest and your slowest recent sprint and quote both. In an invented example, 120 points are left and sprints ran 17 to 23, so the answer is six to eight sprints. Meetings and interruptions are already in that number.

The forecast rests on your history, not on the unit. A study of 55 projects found that counting stories forecast about as well as summing points, with wide uncertainty for both ([Little and Verhoef](https://toddlittleweb.com/Papers/Estimates%20or%20NoEstimates%20HICSS%202016-06-15.pdf)). Change the people or the reference stories, and measure again.

## When to use hours

- **Somebody pays by the hour.** A client billed for time wants time.
- **The date is fixed.** Budgets, client contracts and fixed launches usually call for time-based estimates, at a different level from sprint sizing ([Atlassian](https://www.atlassian.com/agile/project-management/estimation)).
- **One person does the work.** Points exist to bridge different speeds, and there is nothing to bridge.

If nearly every story takes under a day, skip the estimate and count what you finish per week. Scrum does not ask for points either: the [Scrum Guide](https://scrumguides.org/scrum-guide.html) leaves the unit to the developers who do the work.

## Moving from hours to points

1. Pick two or three finished stories everyone remembers. Call the small one a 2 and the large one an 8.
2. Estimate new stories against those, not against a clock.
3. Do not publish a conversion table. People will use it.
4. Measure velocity for a few sprints before you promise anything with it.

Ron Jeffries, who may have invented story points, advises dropping estimates that give a team no value ([Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)). Take that as the test: name a decision that changed because of a point value. If you cannot, the unit is not your problem.

## In the room

Fibonacci is the default deck. A team that estimates in hours can set a custom one, such as `1 2 4 8 16 24 40`, of up to 20 cards. The room computes no velocity and converts no units. Its summary lists each topic with its final value, to copy as Markdown or export as CSV.

## Sources

Read on 2026-12-22.

- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [Mountain Goat Software: Don't equate story points to hours](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)
- [Jørgensen and Escott: Relative estimates of software development effort (2022)](https://dl.acm.org/doi/abs/10.1016/j.infsof.2021.106782)
- [Little and Verhoef: To estimate or #NoEstimates (HICSS 2016)](https://toddlittleweb.com/Papers/Estimates%20or%20NoEstimates%20HICSS%202016-06-15.pdf)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
