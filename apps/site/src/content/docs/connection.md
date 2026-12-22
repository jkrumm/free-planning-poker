---
title: "Connection and errors"
description: "What happens when the network drops or the server restarts, and what each status in the top bar means."
published: 2026-12-07
order: 14
feature: errors
questions:
  - question: "That did not go through. What now?"
    answer: "Try the action again. If it keeps happening, reload the page."
---

A reload or a short loss of network does not cost you your seat. The room reconnects by itself and holds a seat without a connection, with its card, for two minutes.

<figure><img src="/docs/img/reconnecting.webp" alt="A room that lost its connection: a banner says Connection lost, your seat and your vote are kept, and the top bar shows Reconnecting" width="1280" height="660" loading="lazy" /></figure>

| Status | What to do |
|-|-|
| **Live** | Nothing |
| **Connecting** | Wait a moment; if it stays, see below |
| **Reconnecting** | Wait; your seat and vote are kept, and a card marked **Not sent yet** is sent when the connection is back |
| **Restarting** | Wait; the server is updating |
| **Out of date** | Select **Reload page** |
| **Locked** | Type the password or open the invite link |
| **Removed** | Somebody removed you; **Take a seat again** |
| **No seat** | You were away longer than the room holds a seat; **Take a seat again** |

## When Connecting stays

If the top bar stays on **Connecting**, try these steps in order.

1. Reload the page.
2. Try another network, for example your phone's hotspot.
3. If the room opens there, your first network blocks WebSockets, the live connection a room needs. Ask your IT to allow WebSocket connections to free-planning-poker.com.

## Error reports

When the page hits an error, it reports it to the server. A report holds no name, vote, room, topic or password. More in the [privacy notes](/privacy).
