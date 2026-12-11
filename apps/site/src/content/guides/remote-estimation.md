---
title: How do you run a remote estimation session?
description: "Send the items ahead, vote in private, reveal at once, hear the highest and lowest first and park what is unclear. A remote planning poker session, step by step."
published: 2026-12-09
figure: voting
updated: 2026-12-09
draft: false
questions:
  - question: Do we still need a video call?
    answer: "Yes. The room shows the cards and the result, not the conversation. The reason for an estimate is the discussion about the spread, and that needs voices."
  - question: Can people vote before the meeting?
    answer: "Not reliably. The room is built for a live session: it holds a seat without a connection, with its card, for two minutes, and then gives it up."
  - question: Should automatic reveal be on?
    answer: "Leave it off to begin with. A tab that has been hidden for 30 seconds counts as away and does not hold up the countdown, so somebody reading a ticket elsewhere can miss the vote."
  - question: How long should a session be?
    answer: "Short. Atlassian says most teams need about 30 minutes to walk through backlog refinement. Stop at the booked time and park what is left."
---

How do you run a remote planning poker session? Share the items before the call. Vote in private and reveal at once. Hear the lowest and the highest voter first, and park what is still unclear after three rounds. The order matters more than the tool.

## Before the call

**Pick the items.** Take what the team will work on soon, and make sure the product owner can answer questions about each one. Send the list a day ahead, so nobody reads a ticket for the first time while the others wait.

**Book a short slot.** Atlassian says most teams need about 30 minutes to go through backlog refinement ([Atlassian](https://www.atlassian.com/agile/scrum/backlog-refinement)). Stop at the booked time and park what is left.

**Set up the room.** A new room takes a click and needs no account, and the invite link is copied where the browser allows it. A team that returns can book a name for the room, which stays with it for six months after the last visit. A new room is open to anyone who has its link or number. Lock it with a password if outsiders could come across the number. The invite link then carries the password, so send that link to the team only.

**Load the topics.** Type one topic per line, paste lines that start with a ticket key, or drop the CSV export of Jira, Linear, GitHub or Azure DevOps. The room holds up to 200 topics that are waiting or being estimated.

**Name two people.** One runs the session and presses reveal, one writes down the assumptions. A room has no owner, so every player can reveal, settle and move on.

## Agree these before the first item

| Question | A workable answer |
|-|-|
| What does a `?` card mean? | "I do not understand the item yet." The product owner explains, then the team votes again. |
| What does the break card mean? | The team stops for five minutes. |
| What is a small story here? | One or two finished items everybody remembers, to compare against. |
| Which deck? | Fibonacci, the room's default, unless the team has a reason to change. |

## Per item

1. The product owner presents one item.
2. The team asks questions and agrees what "done" means.
3. Everyone who will do the work picks a card in private. The `?` card abstains.
4. Reveal. Until then the server sends your card to no other browser.
5. The lowest and the highest voter explain their thinking first.
6. Settle a value, or vote again.
7. After three rounds without agreement, park the item and write down the open question.

Mountain Goat Software describes the same loop. One to three rounds are usually enough. More than that means the item needs clarification, splitting or a decision from the product owner ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). A team does not need perfect agreement, only enough for the decision the estimate is for.

Keep the item on the screen while you talk. The room shows the topic in the round bar, and the ticket itself can sit in a second window.

## What goes wrong remotely

Remote estimation fails when people multitask, or when one person talks the team into a number before the others have thought. Mountain Goat Software tells the facilitator to make space for quiet disagreement ([Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)). Hidden cards do half of that work. The other half is asking the quiet person by name.

**Somebody has not voted.** After 20 seconds, once a card is in, the round bar names who is missing, and anyone can poke them.

**Somebody tabbed away.** Hide the room's tab for 30 seconds and your seat is dimmed: you count as away. With automatic reveal on, the countdown can start without your vote. Leave it off if your team reads tickets in another tab. If you keep it on, pick a wait long enough for somebody to cancel.

**A connection drops.** A reload or a short loss of network keeps the seat and the card for two minutes. After that, the person takes a seat again.

**Half the team sits in one office.** Mixed set-ups are the hard case. Martin Fowler calls it very difficult to get satellite workers to be effective when most people are co-located. A remote-first team, in the same article, has no co-located sub-groups ([Martin Fowler](https://martinfowler.com/articles/remote-or-co-located.html)). Have everybody join from their own laptop with their own camera, also the five who share a meeting room. Otherwise the office can settle the estimate while the remote people watch.

**The team speaks several languages.** The link carries no language, so each person reads the room in their own: English, German, Spanish, French, Simplified Chinese or Brazilian Portuguese. The last four are marked beta until a speaker has read them through.

**Someone is on a phone.** The room works there too. Cards are reachable with one thumb.

## Time zones

A live session needs an hour that everybody can make. If there is none, a shared room will not fix it. Either split the estimation by region, with each team sizing its own items, or let the developers comment on the ticket in writing and settle it in the next overlap. Both are better than a session where half the team is asleep.

## After the call

The summary lists every topic with its final value, the spread, the number of rounds and how long they took. Copy it as Markdown or export it as CSV and put the values into your tracker: the room does not write back to it. The topics stay with the room, so a parked item is still there next week.

If sessions drag, look at the room's Insights panel. It shows the typical spread and the median time to reveal. A wide spread on many items is a reason to look at how the tickets are written.

## Sources

Read on 2026-12-09.

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Backlog refinement](https://www.atlassian.com/agile/scrum/backlog-refinement)
- [Martin Fowler: Remote versus co-located work](https://martinfowler.com/articles/remote-or-co-located.html)
