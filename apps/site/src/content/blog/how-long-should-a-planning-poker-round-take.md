---
title: How long should a planning poker round take?
description: "No standard sets a time per item. What the sources say, a time budget you can try, where the minutes go and how to measure your own rounds."
published: 2026-12-09
figure: agreement
updated: 2026-12-09
draft: false
questions:
  - question: Is there an official time limit for planning poker?
    answer: "No. The Scrum Guide time-boxes Sprint Planning as a whole and sets no time for estimating a single item. Planning poker itself comes from outside Scrum."
  - question: How many rounds should one item get?
    answer: "Mountain Goat Software says one to three rounds is usually enough. More often means the item needs clarification, splitting or a decision from the product owner."
  - question: Should we use a timer?
    answer: "Use it to end a discussion that has stopped producing new information, not to rush the card. A timer that cuts off the one person who saw a risk costs more than it saves."
  - question: How long should the whole session be?
    answer: "Multiply the items by your typical minutes per item and add a margin for the ones that go long. If that comes to more than an hour, I would book a second session."
---

How long should a planning poker round take? No standard says. As a starting point, plan two to three minutes per item on average, counting every vote on it. Let most items finish in one vote, give a disagreement at most three, and park an item that passes five or six minutes.

Those numbers are my suggestion, not a measurement. Below is what the sources do say, and how to find the figure for your own team.

## What the sources say

James Grenning described planning poker in 2002, after a meeting in which two senior people argued while everyone else dozed. His paper sets no time limit ([the story behind it](https://wingman-sw.com/articles/planning-poker)). It reports that instead of spending 10, 20 or 30 minutes on each story, most estimates took "a minute or so" ([Grenning](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)).

Wikipedia's description of the game lists an egg timer as optional equipment: the moderator or the product owner may turn it over, and when it runs out the discussion stops and the team votes again ([Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)).

Mountain Goat Software names no number of minutes either. It advises time-boxing the discussion so that one item does not consume the whole session, and says one to three rounds is usually enough ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

The Scrum Guide time-boxes Sprint Planning to at most eight hours for a one-month Sprint, and says the event is usually shorter for shorter Sprints. It says nothing about how long one estimate should take ([Scrum Guide](https://scrumguides.org/scrum-guide.html)). For refinement, Atlassian says most teams need about 30 minutes to walk through the process, in a meeting before each Sprint Planning ([Atlassian](https://www.atlassian.com/agile/scrum/backlog-refinement)).

## Where the minutes go

The vote is the cheap part: picking a card takes seconds once the item is understood. The minutes go elsewhere, and each place has its own fix.

- **Reading the item for the first time.** If half the team opens the ticket during the meeting, the first minutes are reading, not estimating. Send the list a day ahead.
- **Questions the product owner cannot answer.** No amount of discussion replaces a missing answer. Write the question down, skip the item and bring it back.
- **Designing the solution.** "We could use a queue" is the start of a design meeting. Some of it is needed, because the estimate depends on the approach. Once the options are named and sized, stop. The choice between them can wait for the person who builds it.
- **An item that is too big.** The cards spread and each new round surfaces another part of the work. That calls for a split, not a longer discussion.

## A budget you can try

For one item, as a starting point:

| Step | Time |
|-|-|
| The product owner presents the item | 1 minute |
| Questions, then everyone picks a card | 1 minute |
| Reveal; if the cards are close, settle and move on | 30 seconds |
| If they differ: lowest and highest explain, vote again | 2 minutes |

An easy item takes about two and a half minutes. A contested one takes four and a half up to the second vote, and a third vote brings it to about six. Then stop: write down the open question, park the item and take the next one.

For the session, multiply. Twelve items at three minutes is 36 minutes, so book 45 and leave room for the ones that go long. For 40 items, book two sessions rather than one long afternoon. Change all of these numbers after two sessions of your own.

## What a timer is for

A timer helps with one thing: the discussion that has stopped producing anything new. It lets anyone end it without being rude.

It is a poor tool for the vote itself: somebody who needs longer to decide may have seen something. In the discussion, the low estimate may reveal a shortcut and the high one a hidden risk. A few minutes spent on that can prevent a bad estimate or a surprise in the sprint ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)).

A useful test while the clock runs: would the decision change? If the product owner would rank the item the same whether it is a 5 or an 8, the team does not need to settle which. The same article asks exactly that.

In Free Planning Poker the round timer is optional: off, 30, 60 or 120 seconds, set for the whole room and applied from the next round. When it runs out, nothing happens unless automatic reveal is on. With it on, a short countdown to the reveal starts, and anyone can cancel it.

A slow vote needs no timer. After 20 seconds, once somebody has voted, the room names who is still missing, and you can poke them.

## Measure your own

You do not have to guess for long. The room's Insights panel shows the median time from the start of a round to its reveal, over the rounds the room has played. That is the time until the cards turn, not the whole time per item, so the talk afterwards comes on top. The session summary lists each topic with its number of rounds and the time they took, and copies as Markdown or exports as CSV.

Look at it after two or three sessions and ask two questions:

- **Which items took the most rounds?** Read their descriptions again. If they were unclear, fix how tickets are written before you shorten anything.
- **Is the median creeping up?** New people, an unfamiliar part of the code or bigger items can all do that. Find out which before you add a rule.

A short round is not the goal. The goal is an estimate that the team trusts, reached without wasting anybody's morning. If the longest item of the day also turned up the biggest risk, that was time well spent.

For the method from start to finish, see the [planning poker guide](/guide).

## Sources

Read on 2026-12-09.

- [James Grenning: Planning Poker, or how to avoid analysis paralysis while release planning (2002)](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Wingman Software: Planning Poker](https://wingman-sw.com/articles/planning-poker)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Mountain Goat Software: Getting better story point estimates](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)
- [Atlassian: Backlog refinement](https://www.atlassian.com/agile/scrum/backlog-refinement)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
