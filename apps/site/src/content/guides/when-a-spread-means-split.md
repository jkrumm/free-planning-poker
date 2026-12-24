---
title: When to split a user story
heading: When should you split a user story?
description: "A wide spread is information, not a failure. Three signs a user story should be split instead of voted on again, and ways to split it."
published: 2026-11-22
figure: split
updated: 2026-12-22
draft: false
questions:
  - question: What does the room mean by split?
    answer: "A split round is one where the cards are further apart than neighbouring cards of the deck. The summary line then reads \"Split: 3 to 13\", and the Result card names the lowest and the highest seat, for example \"Anna voted lowest, Ben highest.\" It is a description of the votes. Whether the story should be split is the team's decision."
  - question: How many re-votes are too many?
    answer: "A second vote after the two ends have spoken is usually enough. A team still apart after a third has a story that needs clarifying, splitting or a decision from the product owner."
  - question: Should we decide on the average?
    answer: "No. An average looks efficient and hides the disagreement, which is information about the story. With a number deck the room shows the average in the middle of the table, beside the cards."
  - question: Who explains first when the cards differ?
    answer: "The two people who played the lowest and the highest card. The room names both of them in the result. The high estimate often points at hidden work or risk, and the low one at a shortcut the others did not see."
  - question: What if the spread is only two neighbouring cards?
    answer: "The room calls that near consensus. A team needs enough agreement for the decision the estimate is for, not identical cards. It picks a final value under Decide, or votes again."
---

When should a team split a story instead of voting on it again? Split it when the lowest and the highest voter describe different amounts of work, when a [second vote](/glossary/re-vote) leaves them apart, or when the estimate is above the largest size your team commits to.

## What the room shows

After the flip a summary line says which of three things happened:

- **[Consensus](/glossary/consensus).** Every card is the same, and that value becomes the topic's final value.
- **Near consensus.** The cards sit on neighbouring positions of the deck.
- **Split.** The cards are further apart. The line reads "Split: 3 to 13", and the Result card names both ends: "Anna voted lowest, Ben highest."

Distance counts in deck positions, so this works for [T-shirt sizes](/glossary/t-shirt-sizing) too. A split describes the votes, not the story: whether to cut it is the team's call. **Decide** under the table offers up to three cards between the median and the average, and one click decides the value. **Vote again** keeps the topic and clears the cards.

## Three signs that the story is too big

**The two ends describe different work.** Ask both to explain. The high card often reveals hidden work or risk, the low one a shortcut ([Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)). If the highest voter's explanation is a part the lowest did not include, the story probably holds two.

**The votes do not converge.** A re-vote is cheap in the room, a third one rarely adds anything. A story still apart then needs clarifying, splitting or a decision from the product owner ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

**The estimate is above your ceiling.** Refinement means breaking backlog items into smaller, more precise ones, and the developers who do the work are responsible for sizing them ([Scrum Guide](https://scrumguides.org/scrum-guide.html)). Set a ceiling and split what is above it. A story that large rarely fits one sprint as one piece.

## Ways to split it

Cut along something a user can see, not along the layers of the code. These patterns come from [Humanizing Work's splitting guide](https://www.humanizingwork.com/the-humanizing-work-guide-to-splitting-user-stories/):

- **Workflow steps.** Deliver a thin slice through the whole flow first, then add the steps in between.
- **Operations.** A story about "managing" something often holds create, edit and delete.
- **Business rules or data.** One rule or one kind of data first, the others as their own stories.
- **Simple and complex.** Build the simplest version, and make each variation its own story.
- **Spike.** If nobody understands how to build it, time-box an investigation first. The guide calls this the last resort.

## After the decision

If the story is split, paste the smaller stories into the room as topics, one per line, and estimate them one by one. If it stays whole, decide a value under **Decide**. Do not reach for the average: it looks efficient and hides the disagreement, which is information ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)).

A clarifying question or a product decision can also end a stuck round, so ask for those first. Splitting is for the case where the story holds two jobs. If neither half can be named, the team does not know enough yet: write down what is missing and take the next story.

## Sources

Read on 2026-12-22.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Humanizing Work: Guide to splitting user stories](https://www.humanizingwork.com/the-humanizing-work-guide-to-splitting-user-stories/) (read on 2026-12-24)
