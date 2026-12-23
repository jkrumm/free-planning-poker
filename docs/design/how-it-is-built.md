# The page on how it is built

What `/how-it-is-built` is for since 2026-12-22, and where its claims come from. The owner asked to "share more of a insight of the software architecture and how we build free planning poker". Its reader is a senior developer who would pass it on. How it is built: `docs/site-content.md`, How it is built.

## The sections

One vote runs through it: an 8, from the click to the reveal, while the server is replaced.

| Section | The reader | Made of |
|-|-|-|
| Opening | sees the measurement and the way of one vote | four stops on felt; the card moves through them once |
| 1 What the others receive | picks a card and compares two messages | an island that runs `step` and `project` |
| 2 Three functions | sees what goes in and what comes out | a drawing, and the names a test forbids |
| 3 Break it yourself | runs a session by its number, a hundred, and switches a bug on | the room simulator in a worker, loaded on a click |
| 4 Replacing the server | follows five steps beside one picture | `SiteStory`, no script |
| 5 The WebSocket bake-off | compares three bars | the 12 runs that all three took part in |
| 6 What it cannot do | reads five limits, each with its number | a list |
| 7 Who writes it | reads four sentences | links to About, self-hosting and `AGENTS.md` |

## Claims

- Every figure and quoted line is in `apps/site/src/data/story.ts` with its evidence, held by `story.test.ts`.
- 105,030 votes is the sum of the seven handoff runs in `docs/v9/evidence/load.md`. Each run has three rounds, and the swap falls into the second. The page says that, that the players were simulated and that the load tests ran on a virtual machine.
- 93 and 137 ms are deliveries with no swap and outside the swap. The bake-off ran on another machine than the load tests, so a sentence about where a time comes from names the test it speaks of.
- Session 303 opens the page: a hostile network, a server swap at 1:29, and with the planted bug a broken rule at 1:16. Its hash is the one `bun run sim --seed 303` prints.
- Session 2035 is the real fault, found by the simulator and fixed in `234f1d8a`.

## Decided

- The opening starts with the measurement. Why version 1 was rebuilt is one sentence in section 7, in the owner's reasons (2026-12-23). Who pays and that it stays free are on About, in six languages.
- How agents work here is three sentences, with nothing on models, cost, machines or other projects.
- "Confirmed" stands for "acknowledged" and "message" for "frame".
- The bars show the 12 runs of all three candidates (Bun 234 ms); the 20 paired runs of Bun and Elysia are in the text, because Effect was not in them.
- A crash is told apart from a swap: a swap saves first, a crash may lose the last 250 ms.
- The page is in the footer, on About, in the documentation index and in the README. The header stays for people who plan.
- English only: its readers read the code, and a translated technical text goes stale first.
- With reduced motion the opening stands in its last state and the five steps of section 4 stack.
