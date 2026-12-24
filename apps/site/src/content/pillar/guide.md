---
title: Planning poker rules and how to play
heading: "Planning poker: rules and how to play"
description: "How planning poker works, in eight short chapters: try a round, see why the cards stay hidden, choose a deck and take a sheet into your first session."
published: 2026-11-22
updated: 2026-12-22
questions:
  - question: What is planning poker?
    answer: "A way for a team to estimate work together. Everyone picks a card in private, all cards turn over at the same moment, and the people with the lowest and the highest card explain before the team votes again."
  - question: Why do the cards follow the Fibonacci sequence?
    answer: "The gaps grow with the size of the work, as the uncertainty does. Nobody has to choose between a 6 and a 7."
  - question: What should we do when the votes are far apart?
    answer: "Ask the lowest and the highest card to explain, then vote again. After three rounds, clarify the story or split it."
  - question: Who votes in planning poker?
    answer: "The people who do the work vote. The Scrum Master votes only when doing part of that work; the product owner explains the story and answers questions."
  - question: When is a story too big to estimate?
    answer: "When nobody can say what done looks like, or it does not fit into one sprint. Split it and estimate the parts."
  - question: Does everyone need an account to estimate?
    answer: "Not in Free Planning Poker. Open a room and share the link. There is no cookie banner either."
---

## Try a round

Planning poker, also called scrum poker, is a way for a team to estimate work together. The story on this table is "Checkout: pay with a saved card". Mara, Pål and Friederike-Charlotte, called Friederike, have already put a card down. Pick yours.

<!-- stage:try -->

In our rooms, half of all rounds reach the reveal within {{median}} seconds.

## How a round runs

Here is the same story with the whole team of seven.

### One story on the table

The product owner reads the story aloud and says why customers want it. The team asks until everybody knows what done means.

### Everyone picks in private

Seven people estimate, because they are the ones [who will do the work](https://scrumguides.org/scrum-guide.html). Each puts a card face down and keeps the number to themselves.

### All cards turn together

3, 5, 5, 5, 8, 8 and 13. Six people see ordinary work. Pål sees something much larger.

### The lowest and the highest explain

Pål thinks the team has to store card numbers itself. Friederike knows that the payment provider does that. The product owner confirms it.

### The team votes again

Now all seven pick a 5. Somebody writes it down and reads the next story.

<!-- stage:round -->

[One to three votes](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker) are usually enough for a story.

## Why cards stay hidden

Imagine Mara had said "that's a five" before anyone picked. Switch to that round and watch the cards.

Friederike then moves up to the 5 and Pål comes down to the 8. The team looks almost agreed, and nobody asks who stores the card numbers.

<!-- stage:hidden -->

The effect is called anchoring. In an experiment from 1974, a wheel of fortune was spun in front of people, who then estimated what percentage of the countries in the United Nations are African. [The number on the wheel pulled their answers](https://stanford.edu/~jlmcc/Presentations/tversky_kahneman_1974.pdf), although it had nothing to do with the question.

<!-- stage:wheel -->

In Free Planning Poker your card stays on the server until the reveal, so no other browser can show it early.

## What a spread tells you

The spread is the distance between the lowest and the highest card. Three shapes come up again and again.

### Close

**Write one down.** Everyone sees about the same work. Agree on one of the two cards and take the next story.

### One outlier

**Let that person explain.** They know something the others missed, or the other way round. Then vote again.

### Two camps

**Ask what each side included.** The team is estimating two different stories. Settle which one is meant, or split it.

<!-- stage:shapes -->

The average hides all of this. Between a 5 and a 13 an 8 looks fair, and [nobody learns why the two were apart](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker).

Full agreement is rare, and rarer in a larger team. We counted it in {{rounds}} rounds in our rooms.

<!-- stage:agreement -->

With seven to nine voters, as in the team above, everybody picked the same card in {{agree-7}} of the rounds.

## Which cards to use

Start with Fibonacci ({{deck-fibonacci}}), the default in our rooms, unless your team already has a scale it likes. The numbers move further apart as the work gets bigger, because [a 2 and a 3 are easy to tell apart and a 20 and a 21 are not](https://www.atlassian.com/agile/project-management/estimation).

<!-- stage:cards -->

### Modified Fibonacci

Rounder numbers at the top, for sessions with large, early ideas.

{{deck-modified-fibonacci}}

### Powers of two

Every card is twice the one before it.

{{deck-powers-of-two}}

### T-shirt sizes

No numbers at all. Good for a first pass over a long backlog.

{{deck-t-shirt}}

<!-- stage:decks -->

Every deck also has a ? for "I don't know yet" and a coffee cup for a break.

## Points, hours, dates

A story point says how big one story is next to another. It covers [the amount of work, how complicated it is and how much is unknown](https://www.mountaingoatsoftware.com/blog/what-are-story-points). A new colleague needs longer for the saved card than Mara does, and both can say that it is bigger than a login form.

This table is a start. Replace each line with a story your team has finished.

| Story points | What it usually means |
|-|-|
| 1 | You have done it many times, in one place |
| 2 | Routine, with a few more places to touch |
| 3 | Clear steps that need some care |
| 5 | You still have to find out how to build a part of it |
| 8 | A large piece with a real risk in it |
| 13 | So large or unclear that you should try to split it |
| 21 | Too big for a sprint: split it first |

<!-- stage:points -->

People will ask for a date. Add up the points that are left and divide them by what the team finished in its last sprints. The slowest and the fastest give you a range.

Contracts and fixed launch dates [still call for hours](https://www.atlassian.com/agile/project-management/estimation). A fixed number of hours per point does not help there: [the points stop being a comparison](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker).

<!-- stage:dates -->

Give the range as the answer, and update it after every sprint.

## When it goes wrong

Eight sentences from estimation meetings, and what to do when you hear one.

| What you hear | What to do |
|-|-|
| "That's a five, right?" | Ask for cards first. Numbers are spoken after the reveal. |
| "Let's just take the average." | Hear the lowest and the highest card, then vote again. |
| "Fine, I'll take the 8 too." | Stop voting. Write down the open question and park the story. |
| "I have no idea what this is." | Leave it out today. The product owner clarifies it first. |
| "Can't this be a three?" | The product owner decides what gets built. The people who build it decide how big it is. |
| "So how many hours is a 5?" | Name a finished story that was a 5. |
| "The other team does 40 points." | Every team has its own scale. Compare yours with its own last sprints. |
| "We need a number on every ticket." | Estimate what somebody will plan with, and skip the rest. |

<!-- stage:phrases -->

If you hear the same sentence every week, bring it to the retrospective.

## Your first session

Five stories and half an hour are enough to start. Copy this sheet into the invitation.

**Before**

- Pick five stories that could start soon
- Send them to the team a day ahead
- Agree on a finished story that was a 3
- Open a room and share the link

**For each story**

- Read it out and answer questions
- Everyone picks a card and says no number
- Turn all cards together
- The lowest and the highest explain
- Vote again and write the number down

**When you are stuck**

- Three votes and still apart: park the story
- Two camps: split the story
- A question mark: ask the product owner
- Time is up: stop, the rest can wait

<!-- stage:sheet -->

### On a call

Keep a voice channel open: the cards show that you disagree, and people say why. Ask quiet colleagues by name.

### More than ten people

The Scrum Guide describes a team as [typically 10 or fewer people](https://scrumguides.org/scrum-guide.html), so ask whether two teams could estimate apart. Otherwise the people who do the work vote and the others watch. A room holds 30 players.

<!-- stage:notes -->

## Background

### Where it comes from

- **2002:** James Grenning sits in a planning meeting in American Fork, Utah. Two senior people debate, the others doze, and [he hands out note cards](https://wingman-sw.com/articles/planning-poker). [His paper](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf) describes the game.
- **2005:** Mike Cohn publishes [Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning), with a chapter on story points.
- **2008:** Researchers test planning poker in a real software project.
- **Since then:** Ron Jeffries writes that he [may have invented story points, and is sorry now](https://ronjeffries.com/articles/019-01ff/story-points/Index.html).

### Does it work?

In [the 2008 study](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058), half of a project's tasks were estimated with planning poker. The team's agreed numbers were more accurate than the average of the same people's own numbers. Experts who estimated other tasks alone did about as well.

### Sources

Read on 2026-12-22.

- [James Grenning: Planning Poker, how it started](https://wingman-sw.com/articles/planning-poker)
- [James Grenning: Planning Poker, the 2002 paper](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mike Cohn: Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning)
- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Tversky and Kahneman: Judgment under Uncertainty (1974)](https://stanford.edu/~jlmcc/Presentations/tversky_kahneman_1974.pdf)
- [Moløkken-Østvold, Haugen and Benestad: Using planning poker for combining expert estimates (2008)](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
