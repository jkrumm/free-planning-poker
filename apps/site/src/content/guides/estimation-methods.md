---
title: Agile estimation techniques compared
heading: Which agile estimation technique should you use?
description: "Planning poker, affinity estimation, Magic Estimation, T-shirt sizes and Wideband Delphi compared by backlog, group, time and result, with steps."
published: 2026-12-23
updated: 2026-12-23
draft: false
questions:
  - question: "Which method is fastest for a large backlog?"
    answer: "Magic Estimation and affinity estimation both work through many items in one meeting, because people place items in silence and discuss only a few afterwards."
  - question: "Can a team combine planning poker with another method?"
    answer: "Yes. Give the whole backlog a rough size with affinity or Magic Estimation, then use planning poker for the items that are near in time, contested, surprisingly large or important."
  - question: "Is T-shirt sizing a different method from planning poker?"
    answer: "Not necessarily. Sizes can be sorted without cards, and they are also a card deck you can play planning poker with."
---

Which estimation method should a team use? Use [planning poker](/glossary/planning-poker) for a smaller number of items that need talk. Switch when the size of the backlog, the group, the time or the result you need calls for one of four others: affinity estimation for too many items to take one at a time, Magic Estimation for a first number on 100 or more in one short meeting, T-shirt sizes for a team new to relative estimating, and Wideband Delphi for a task breakdown and a range before a project is approved.

|Method|Backlog; group|Time; result|
|-|-|-|
|Planning poker|Fewer items that need talk; the people who do the work|Target of about 20 items an hour; story points|
|Affinity estimation|Too many to take one at a time; the people who do the work|About 60 items an hour, sometimes over 100; rough points and a list to discuss|
|Magic Estimation|100 to 200 items; the team, product owner watching|10 to 15 minutes announced; a place on the scale for each story|
|T-shirt sizes|A first pass; no figure given|No figure given; sizes such as S, M and L|
|Wideband Delphi|Up to several dozen tasks; moderator, project manager, 2 to 4 estimators|Several meetings plus preparation; task list and a range in hours|

Each figure is sourced in the method's section.

## Affinity estimation

In affinity estimation the people who do the work sort items under story point values, mostly in silence ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/affinity-estimation), the source for this section).

1. Set up the story point values as columns, going up.
2. Someone reads an item briefly.
3. One estimator places it under a value without talking.
4. Others may move it once, silently.
5. If anyone wants a second move, it goes to a discussion pile.
6. Estimate that pile with planning poker.

Prefer it to planning poker when there are too many items to estimate one at a time. A team typically gets through about 60 items an hour, sometimes more than 100, against a coaching target of about 20 with planning poker. You get rough story points and a list of items that need attention. The cost is limited conversation, and the estimates are often less accurate.

## Magic Estimation

In Magic Estimation everyone places stories on a scale in parallel. Boris Gloger developed it from Lowell Lindstrom's affinity estimation idea. These steps come from Gloger's book, as quoted on [borisgloger.com](https://www.borisgloger.com/blog/dynamic-magic-estimation-funktionalitaet-schaetzen-3-0) (in German).

1. The product owner prepares the stories and hands them out evenly.
2. Lay out the scale.
3. In silence, without gestures, everyone places their own stories on the scale at the same time.
4. Everyone then moves other stories they disagree with, again and again if needed.
5. The product owner marks stories that keep jumping, because those need clarifying.
6. It ends when nobody moves anything.

Prefer it to planning poker when a whole backlog of 100 or more items needs a first number in one short meeting. In [David Campey's account](https://campey.blogspot.com/2010/09/magic-estimation.html) of Gloger's own session, Gloger announced 10 to 15 minutes for 100 to 200 items. The cost is that nobody explains anything while it runs.

## T-shirt sizes

With [T-shirt sizes](/glossary/t-shirt-sizing) the team labels items S, M, L and so on by comparing them ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/estimating-with-tee-shirt-sizes)). The steps follow [TeamRetro](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/).

1. Agree on a small and a large reference item.
2. Give each item a size.
3. Discuss the items where people differ.

Prefer it to planning poker when a team is new to relative estimating. The cost is that sizes do not add up, and one person's XL is not another's. Teams work around this by putting numbers behind the sizes, for example medium = 5 and large = 10, and later move to numbers. Sizes also work as a card deck inside planning poker.

## Wideband Delphi

Wideband Delphi estimates tasks in hours over several anonymous rounds with a moderator. Barry Boehm and colleagues developed it from the Delphi method in the early 1970s. This section follows Karl Wiegers, in three parts: [who takes part](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-1/), [the rounds](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-2/) and [the results](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-3/).

1. A moderator, the project manager and two to four other estimators meet for a kickoff.
2. Each estimator alone lists the tasks and estimates them in hours.
3. In the estimation meeting the moderator charts the estimates anonymously, and everyone revises theirs silently over several rounds.
4. Stop after four rounds, after about two hours, when the estimates are close enough or when nobody changes.
5. Merge the tasks and review them in one more meeting.

Prefer it to planning poker when a project needs a task breakdown and a range before approval, and influential people should not steer the number. You get a task list, assumptions and a range in hours: the average is the planned case, the lowest value the best case and the highest the worst. It works for up to several dozen tasks. The cost is several meetings plus preparation.

## Other techniques you will meet

These follow [Parabol's list](https://www.parabol.co/blog/agile-estimation-techniques/).

- **Three-point estimate.** Ask for an optimistic (O), a most likely (M) and a pessimistic (P) value. The triangular average is (O + M + P) / 3, the beta average (O + 4M + P) / 6.
- **Dot voting.** People put dots on stories, more dots for more effort. Hide the votes until everyone is done, or the first dots anchor the rest.
- **Bucket system.** A large backlog is sorted into buckets of similar size.
- **#NoEstimates.** Drop size estimates and forecast from the work the team finishes: [why still estimate?](/blog/why-still-estimate)

## When planning poker is the one

In planning poker everyone picks a card in secret, all turn them over together and the team discusses only the disagreements. [James Grenning wrote it up in 2002](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf): most stories took a minute or so, and without discussion, Grenning warned, the estimates can become meaningless.

It is the better choice when items deserve careful discussion ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/affinity-estimation)). You can combine methods: run affinity or Magic Estimation first, then use planning poker for the items that are near in time, contested, surprisingly large or important.

## Sources

Read on 2026-12-23.

- [James Grenning: Planning Poker (2002)](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mountain Goat Software: Affinity Estimation](https://www.mountaingoatsoftware.com/agile/story-points/affinity-estimation)
- [Mountain Goat Software: Estimating with Tee Shirt Sizes](https://www.mountaingoatsoftware.com/agile/estimating-with-tee-shirt-sizes)
- [TeamRetro: T-shirt sizing](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)
- [borisgloger: Dynamic Magic Estimation (German)](https://www.borisgloger.com/blog/dynamic-magic-estimation-funktionalitaet-schaetzen-3-0)
- [Parabol: 12 agile estimation techniques](https://www.parabol.co/blog/agile-estimation-techniques/) (read on 2026-12-24)
- [David Campey: Magic Estimation](https://campey.blogspot.com/2010/09/magic-estimation.html)
- [Karl Wiegers: Wideband Delphi Team Estimation, Part 1](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-1/)
- [Karl Wiegers: Wideband Delphi Team Estimation, Part 2](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-2/)
- [Karl Wiegers: Wideband Delphi Team Estimation, Part 3](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-3/)
