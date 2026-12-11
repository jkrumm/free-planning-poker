---
title: "Planning poker: the complete guide"
heading: "Planning poker: how it works and how to run it"
description: "How planning poker works: the steps of a round, decks and story points, what a wide spread means, remote and large teams, and the mistakes to avoid."
published: 2026-11-22
updated: 2026-12-09
verdict: "Everyone picks a card in private, all reveal at once, and the gap starts the talk."
questions:
  - question: What is planning poker?
    answer: "A way for a team to estimate work together. Everyone picks a card in private, all cards are revealed at the same moment, and the team talks about the gap between the lowest and the highest card before it settles on one value."
  - question: Why do the cards follow the Fibonacci sequence?
    answer: "The gaps between the numbers grow with the size of the work, as the uncertainty does. Nobody has to argue whether a story is a 6 or a 7: the choice is 5 or 8."
  - question: What should we do when the votes are far apart?
    answer: "Ask the people who played the lowest and the highest card to explain their reasoning, then vote again. If the team is still apart after a few rounds, clarify the story or split it."
  - question: When is a story too big to estimate?
    answer: "When nobody can say what done looks like, or when it is bigger than the largest size your team takes into a sprint. Split it and estimate the parts."
  - question: Does everyone need an account to estimate?
    answer: "Not in Free Planning Poker. Open a room, share the link and estimate. There is no account, no sign-up and no cookie banner."
---

Planning poker is a way for a team to estimate work together. Everyone picks a card in private, the cards turn over at the same moment, and the team talks about the gap. The talk is the point. The number that comes out is a by-product you can plan with.

<!-- figure:split -->

Teams also call it scrum poker. The [Scrum Guide](https://scrumguides.org/scrum-guide.html) names no estimation method. It says that the developers who will do the work are responsible for the sizing.

## Where planning poker comes from

James Grenning describes [how it started](https://wingman-sw.com/articles/planning-poker): in 2002 in American Fork, Utah, he was facilitating an XP planning meeting that two senior people filled with debate while everyone else dozed. He gave the team note cards. His [paper from April 2002](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf) sets out the game: the customer reads a story, each programmer writes an estimate without discussing it, and all cards turn over together.

His deck had cards for 1, 2, 3, 5, 7 and 10 days, plus infinity for a story too big to estimate. The aim was that the whole team takes part, not only the most vocal or most senior people. Grenning reports that most stories then took a minute or so, instead of 10 to 30.

Mike Cohn made the method widely known with his book [Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning), published in 2005. [Wikipedia](https://en.wikipedia.org/wiki/Planning_poker) describes planning poker as a variation of the Wideband Delphi method. Grenning writes that he had forgotten Delphi by then, if he ever knew it, and that the idea came from silent brainstorming at an earlier job.

## A planning poker round, step by step

One person runs the session. The product owner brings the items and answers questions. The people who will do the work estimate.

1. **Present one item.** The product owner says what it is and why it matters.
2. **Ask questions.** The team clarifies the assumptions and agrees what must be true for the item to count as done.
3. **Pick in private.** Each person chooses a card and shows nobody.
4. **Reveal together.** All cards turn over at once.
5. **Talk about the ends.** If the cards differ, the people with the lowest and the highest card explain their thinking first.
6. **Vote again.** The team picks again with what it has just learned.
7. **Record a value.** Stop when the team understands the item well enough to plan with the number.

Perfect agreement is not the goal. Mountain Goat Software puts it as [enough agreement to support the decision](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker) the estimate is for. One to three rounds are usually enough. After that, the item needs clarification, splitting or a decision from the product owner.

Hidden cards exist for one reason: anchoring. Once somebody says "this is probably a three", everyone has heard three. Some move toward it, and some stop thinking. A private pick gives every estimator an opinion before they hear another one.

In Free Planning Poker the card stays on the server until the reveal. No other browser receives it, so nobody can peek.

## Decks and scales

A deck is the set of values a team may answer with. Useful decks have gaps that widen as the work grows, because [telling a 2 from a 3 is easy and telling a 20 from a 21 is guesswork](https://www.atlassian.com/agile/project-management/estimation).

- **Fibonacci:** 1, 2, 3, 5, 8, 13, 21. The default in the room, and the usual place to start.
- **Modified Fibonacci:** 0, ½, 1, 2, 3, 5, 8, 13, 20, 40, 100. Rounder at the top, for sessions that include large, early items.
- **T-shirt sizes:** XS to XXL. For a first, rough pass over a backlog nobody has sized.
- **Powers of two:** 1, 2, 4, 8, 16, 32, 64. Each card is twice the one before.
- **Custom:** your own values, if the team already has a scale it trusts.

Every deck in the room has a `?` card for "I do not know enough to estimate" and a break card.

Why Fibonacci and not every number from 1 to 21? Fine steps invite fine arguments. Nobody can tell a 6 from a 7 in advance, so the deck offers [5 or 8](https://www.atlassian.com/agile/project-management/fibonacci-story-points). And why not a deck that only doubles? "Exactly twice as much work" claims more precision than anyone has. With Fibonacci, a task about twice the size of a 5 has to be [an 8 or a 13](https://en.wikipedia.org/wiki/Planning_poker).

The deck matters less than using it the same way every time. A team that changes scales loses the history it forecasts with.

## Story points, and why not hours

A story point is a unit for the [effort of one item compared with another](https://www.mountaingoatsoftware.com/blog/what-are-story-points). It weighs the amount of work, its complexity and the risk in it. A 2 is about twice a 1, whoever picks it up.

That is what hours cannot do. A senior developer and a new colleague need different amounts of time for the same task, so they argue about hours. They can still agree that it is twice as big as the login form they both know.

Points are not cut off from time: effort is about how long something takes. What a point is not is a fixed number of hours. Once "one point is eight hours" is a rule, the estimate depends on who does the work again, and [the benefit of relative estimation is gone](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker).

Here is an example of reference values for the default deck. Write your own with stories your team has finished; the words matter less than the examples behind them.

| Story Points | What it usually means |
|-|-|
| 1 | A change the team has made many times, in one place |
| 2 | Routine work with a few more places to touch |
| 3 | Clear steps, but real work or some care needed |
| 5 | Open questions about how to build it |
| 8 | A large piece with real uncertainty or risk |
| 13 | So large or unclear that splitting is worth a try |
| 21 | Too big to plan: split it before it goes into a sprint |

A date still comes out of points, through velocity: the points the team finishes in a sprint. Divide the points left by the velocity of recent sprints. That gives the number of sprints to go, best quoted as a range. Hours stay useful where [money or a fixed date hangs on them](https://www.atlassian.com/agile/project-management/estimation), such as a client contract or a launch.

Points have critics, including one of the people closest to their origin. Ron Jeffries writes that he [may have invented story points and is sorry now](https://ronjeffries.com/articles/019-01ff/story-points/Index.html) if he did. He finds them weak for predicting when work will be done and harmful for comparing teams. His advice is to drop estimates that give your team no value.

## What a spread means

The spread is the distance between the lowest and the highest card. A narrow one says the team sees the same piece of work. A wide one says it does not, and that is worth more than any average.

- **The high card** often points at hidden work: a data migration, testing, a security review, an edge case.
- **The low card** may point at a shortcut: a component that already exists, or a simpler design.
- **A `?`** says the item is not ready. Take the question to the product owner.

Do not average it away. Between a 5 and a 13, calling the item an 8 feels fair and [throws away the disagreement](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker) before anyone has learned why it was there.

In Free Planning Poker the cards turn over at their seats, and the middle of the table shows the average of the cards that stand for a number. Read the Result card before that figure: it counts the votes per card, marks the lowest and the highest, and lists who played what. When everyone agrees, the cards gather into one stack.

<!-- figure:result -->

<!-- figure:agreement -->

## Remote planning poker

A remote session runs the same round. What changes is that you cannot see who is lost, distracted or waiting.

- **Send the items ahead,** so nobody reads a ticket for the first time while the others wait.
- **Keep a voice call open.** The cards show that you disagree, not why.
- **Timebox.** Stop at the booked time and park what is left.
- **Ask quiet people by name.** Hidden cards protect their vote, not their turn to speak.

A shared room replaces the physical deck. Open one, send the link, and each person joins from a laptop or a phone. You can paste a list of topics or import a CSV export from Jira, Linear, GitHub or Azure DevOps, and copy the results out at the end as Markdown or CSV. The link carries no language, so each person reads the room in their own.

## Planning poker with a large team

Past about ten people, ask whether this is one team. The [Scrum Guide](https://scrumguides.org/scrum-guide.html) describes a Scrum Team as typically 10 or fewer, and says a team that grows too large should reorganize into several teams with one product goal and one backlog. Each can then estimate its own work.

When the whole group has to estimate together:

- **Let the people who do the work vote.** The rest can still [join the discussion](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating) without a card.
- **Weigh knowledge, not votes.** The team does not take the most popular number. The person who wrote the code in question [gets more credence](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating) than one who has never seen it.
- **Name who presses reveal,** so the group does not wait on itself.
- **Hear the ends only.** Two voices, then a new vote. Thirty explanations are a different meeting.

One room takes up to 30 players, with spectators beside the table who never block a reveal.

## Planning poker anti-patterns

- **Saying a number before the reveal.** It anchors the room, and the cards might as well be open.
- **Averaging a split.** The team records a number and learns nothing.
- **Voting until the room gives up.** Agreement reached by exhaustion is not agreement. Park the item and write down the open question.
- **Estimating what is not ready.** A number makes an unclear item look planned.
- **The product owner pushing estimates down.** The product owner decides what gets built, not how big it is.
- **Converting points into hours.** You get hours with extra rounding.
- **Comparing teams by velocity.** Every team has its own scale, so a 5 here is not a 5 there.
- **Estimating everything.** If an item only needs a rough size, use a faster method. If nobody decides anything from the number, skip it.

## Does it work?

The best evidence is modest. In a [study of one software project](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058), published in 2008, half of the tasks were estimated with planning poker. The group's agreed estimates were less optimistic and more accurate than the average of the same people's individual estimates. Experts who estimated other tasks of the project on their own reached similar accuracy.

So do not expect a forecast machine. The same study also found that more effort went into the planning poker tasks, because their changes were more complex, possibly because of what the group discussion brought up.

## Sources

Read on 2026-12-09.

- [James Grenning: Planning Poker, how it started](https://wingman-sw.com/articles/planning-poker)
- [James Grenning: Planning Poker, the 2002 paper](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mike Cohn: Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning)
- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Mountain Goat Software: Why the whole team should participate when estimating](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
- [Moløkken-Østvold, Haugen and Benestad: Using planning poker for combining expert estimates](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)