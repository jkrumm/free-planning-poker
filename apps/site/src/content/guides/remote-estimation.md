---
title: How do you run a remote estimation session?
description: "Send the stories ahead, vote in private, reveal at once, hear the highest and lowest first and park what is unclear. A remote planning poker session, step by step."
published: 2026-12-09
figure: voting
updated: 2026-12-22
draft: false
questions:
  - question: Do we still need a video call?
    answer: "Yes. The room shows the cards and the result, not the conversation. The reason for an estimate is the discussion about the spread, and that needs voices."
  - question: Can people vote before the meeting?
    answer: "Not reliably. The room is built for a live session: it holds a seat without a connection, with its card, for two minutes, and then gives it up."
  - question: Should automatic reveal be on?
    answer: "Leave it off to begin with. A tab that has been hidden for 30 seconds counts as away and does not hold up the countdown, so somebody reading a ticket elsewhere can miss the vote."
  - question: How long should a session be?
    answer: "Short and time-boxed. Atlassian suggests two hours for a first refinement session and one hour for each after it. Stop at the booked time and park what is left."
---

How do you run a remote [planning poker](/glossary/planning-poker) session? Share the stories before the call. Vote in private and reveal at once. Hear the lowest and the highest voter first, and park what is still unclear after a second vote.

## Before the call

**Pick the stories.** Take what the team will work on soon, make sure the product owner can answer questions about each, and send the list a day ahead.

**Book a fixed slot.** One hour is enough after the first [refinement session](/glossary/backlog-refinement), which may need two ([Atlassian](https://www.atlassian.com/agile/scrum/backlog-refinement)). Stop at the booked time and park what is left.

**Set up the room.** A new room needs no account. A returning team can book a name, which stays with it for six months after the last visit. Anyone with the link or number can join, so lock the room with a password if outsiders could find it, and send that invite link to the team only.

**Load the topics.** Type one per line, paste lines that start with a ticket key, or drop a CSV export from Jira, Linear, GitHub or Azure DevOps. The room holds up to 200 open topics.

**Name two people.** One runs the session and presses reveal, one writes down the assumptions.

## Agree these first

| Question | A workable answer |
|-|-|
| What does a `?` card mean? | "I do not understand the story yet." The product owner explains, then the team votes again. |
| What does the break card mean? | The team stops for five minutes. |
| What is a small story here? | One or two finished stories everybody remembers. |
| Which deck? | Fibonacci, unless the team has a reason to change. |

## Per story

1. The product owner presents one story.
2. The team asks questions and agrees what "done" means.
3. Everyone who will do the work picks a card in private.
4. Reveal. Until then the server sends your card to no other browser.
5. The lowest and the highest voter explain first.
6. Decide a value, or vote again.
7. Still apart? Park the story and write down the open question.

Aim for enough agreement to make the decision the estimate is for, not for identical cards. The room shows the topic in the round bar, and the ticket can sit in a second window.

## What goes wrong remotely

People multitask, or one person talks the team into a number before the others have thought. Hidden cards solve half of that. The other half is making space for quiet disagreement ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)): ask the quiet person by name.

**Somebody has not voted.** The votes card beside the table names who is missing. After 20 seconds, once a card is in, anyone can poke them.

**Somebody tabbed away.** A tab hidden for 30 seconds counts as away, and auto reveal can start without that vote. Leave auto reveal off if your team reads tickets in another tab.

**A connection drops.** A reload or a short network loss keeps the seat and the card for two minutes.

**Half the team sits in one office.** It is very difficult to make remote workers effective when most people are co-located ([Martin Fowler](https://martinfowler.com/articles/remote-or-co-located.html)). Have everyone join from their own laptop and camera, also the five who share a meeting room.

**The team speaks several languages.** Each person reads the room in their own: English, German, Spanish, French, Simplified Chinese or Brazilian Portuguese. The last four are marked beta until a speaker has read them.

**Someone is on a phone.** The room works there too.

## Time zones

A live session needs an hour everybody can make. If there is none, split the estimation by region, with each team sizing its own stories, or let developers comment on the ticket in writing and decide it in the next overlap.

## After the call

The summary lists every topic with its value, [spread](/glossary/spread), rounds and duration. Copy it as Markdown or export it as CSV into your tracker: the room does not write back. The topics stay with the room, so a parked story is still there next week.

If sessions drag, check the room's Insights panel for the typical spread and the median time to reveal. A wide spread on many stories points at how the tickets are written, not at the call.

## Sources

Read on 2026-12-22.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Backlog refinement](https://www.atlassian.com/agile/scrum/backlog-refinement)
- [Martin Fowler: Remote versus co-located work](https://martinfowler.com/articles/remote-or-co-located.html)
