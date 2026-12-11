---
title: What to do when the team never agrees on an estimate
description: "One stuck story is normal. A team that is stuck on most of them has a different problem. How to end the first and how to find the cause of the second."
published: 2026-12-09
figure: split
updated: 2026-12-09
draft: false
questions:
  - question: Do we have to agree on one number?
    answer: "No. The Agile Alliance warns that making consensus an obligation can erase the information a wide spread carries. The team needs a value it can live with for the decision at hand, or an open question to answer first."
  - question: Should we average the votes?
    answer: "Rather not. Mountain Goat Software advises another round and then asking who can support a suggested number. If a team insists on arithmetic, it recommends the median over the mean."
  - question: What do we do with an item nobody agrees on?
    answer: "Park it with the open question written down, split it, or ask the product owner to decide what is in scope. James Grenning's paper also allows taking the low estimate."
  - question: Why do we disagree on almost every item?
    answer: "Usually because the team compares against different things: no shared reference stories, no shared definition of done, or items that arrive unprepared."
---

What should a team do when it never agrees on an estimate? First check whether it is one item or most of them. One stuck item gets a short exit: another round, a value everybody can support, or park it. Disagreement on most items is rarely a voting problem. Usually the team is measuring against different things, and more rounds will not fix that.

## Is it really disagreement?

I do not count a 5 next to an 8 as a conflict. The cards are neighbours on the scale: pick one and move on. A 3 next to a 13 is worth talking about, because two people are picturing different work.

If your retrospective says "we never agree", count first. Over the last two sessions, how many items ended more than one card apart after the second vote? As a rough rule of thumb, two out of twenty points at two unclear tickets, and twelve out of twenty at a pattern.

## One stuck item

**Let the ends explain.** The lowest and the highest voter speak first. The high card often hides a risk, the low one a shortcut. Do not argue anyone into a number: ask what they saw.

**Name the assumption.** Two questions work well: what would have to be true for this to be a 3, and what would have to be true for a 13? Mountain Goat Software suggests exactly this ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)). The answers are usually facts somebody can check.

**Vote once more.** Make it the second or third vote on the item, and the last one. If the cards still differ, suggest a value and ask whether everybody can support it. Supporting is weaker than agreeing: it means the concerns were heard and the number is good enough for the decision. Mountain Goat Software prefers this to averaging, and says that where a team insists on a formula, the median beats the mean ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/dont-average-during-planning-poker)).

**Or park it.** Grenning's original paper is relaxed about this: if there is no consensus, do not sweat it, it is one story out of many. Defer it, split it, or take the low estimate ([Grenning](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)). I would skip the third option for anything with a deadline on it. A parked item with a written question is honest. A number nobody believes ends up in a plan.

Also ask whether the answer matters. If the product owner would order the backlog the same way for a 5 or an 8, stop discussing.

## Disagreement on most items

Find the row that sounds like your last session.

| What you see | Likely cause | Fix |
|-|-|-|
| Everybody's numbers run high or low, person by person | No shared reference stories | Pick two finished items and give them fixed values |
| "Done" means different things | No shared definition of done | Write it down and estimate to it |
| Questions take most of the meeting | Items arrive unprepared | Refine before estimating |
| Specialists vote apart | Each estimates only their own part | Estimate the whole item, all work included |
| Debates about hours | Some think in time, some in points | Pick one unit |

**Reference stories.** Take a small finished item everybody remembers and call it a 2, not a 1, so there is room below. Take a clearly bigger one and call it a 5 or an 8. Keep both visible while you vote. Mountain Goat Software recommends two or three such baselines, chosen from completed work and revisited when estimates start to drift ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/story-point-baselines)). Then the question changes from "how big is this?" to "is this more like the 2 or the 8?", which is easier to answer.

**A definition of done.** One person includes tests, the review and the deployment. Another includes the code. Both are right about their own number. The Scrum Guide calls the Definition of Done the shared understanding of what completed work includes, and requires every team to have one ([Scrum Guide](https://scrumguides.org/scrum-guide.html)). Write it on one screen and point at it.

**Refinement.** Estimating is a poor moment to discover that nobody knows what the item asks for. The same guide describes refinement as breaking items down and adding detail, and says the developers who do the work are responsible for sizing them.

**The whole item.** A tester's 8 and a developer's 2 may describe the same ticket. The estimate is for the item, not for one role's share of it, so the testing counts even for people who will not do it.

**The unit.** If half the team converts every card to hours, they argue about speed, and people differ in speed. Decide once whether a card means relative size or time.

## When disagreement is the point

A team that agrees on everything at the first vote may be anchored. The cards are hidden precisely so that opinions form before anyone talks, and a wide spread is information about the work. The Agile Alliance lists it as a pitfall to make convergence an obligation rather than a natural result of the conversation ([Agile Alliance](https://agilealliance.org/glossary/planning-poker/)).

The research backs the talking, with a limit. In a software project, estimates that a group agreed on with planning poker were less optimistic and more accurate than the average of the individual estimates for the same tasks ([Moløkken-Østvold, Haugen and Benestad, 2008](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)). A study with student teams found the opposite effect for the students: planning poker made their over-optimism worse. Experts in the same study did better with it than with a plain average, and the authors conclude that the bias shrinks as expertise grows ([Mahnič and Hovelja, 2012](https://dl.acm.org/doi/10.1016/j.jss.2012.04.005)).

Both are single studies in particular settings. My reading: discussion helps most when the people talking know the work. If your team is new to a codebase, no voting rule will create the knowledge. Spend an hour on a spike, then estimate.

## Check whether it worked

After the session, list the parked items and why. That list is your refinement agenda.

Free Planning Poker gives you the rest:

- The result of a round marks the lowest and the highest card and lists who played what.
- **Vote again** keeps the topic and clears the cards.
- The Insights panel shows the share of rounds with consensus and the typical spread.

Watch the last two figures over a few sessions. If they do not move after the reference stories are in, look at the tickets next.

For the method from start to finish, see the [planning poker guide](/guide).

## Sources

Read on 2026-12-09.

- [James Grenning: Planning Poker, or how to avoid analysis paralysis while release planning (2002)](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mountain Goat Software: Don't average during planning poker](https://www.mountaingoatsoftware.com/agile/dont-average-during-planning-poker)
- [Mountain Goat Software: Getting better story point estimates](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)
- [Mountain Goat Software: Story point baselines](https://www.mountaingoatsoftware.com/agile/story-points/story-point-baselines)
- [Agile Alliance: Planning poker](https://agilealliance.org/glossary/planning-poker/)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Moløkken-Østvold, Haugen, Benestad: Using planning poker for combining expert estimates in software projects (2008)](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)
- [Mahnič, Hovelja: On using planning poker for estimating user stories (2012)](https://dl.acm.org/doi/10.1016/j.jss.2012.04.005)
