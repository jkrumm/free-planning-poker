# v9 plan

How the rewrite is staged and what each row builds. The rows the factory runs are in `docs/plan/v9/`; that folder wins over this page. All four stages are written out; shipped rows are under its `done/`.

![The first stages as parallel lanes with the two owner stops](diagrams/lanes.svg)

## Rules

- A row is one change that ships alone and fits one lead session. Its facts carry what the lead needs; the contract is `ARCHITECTURE.md`, the behaviour `UX.md`.
- **Gates, no Spec.** `docs/plan/v9/plan.md` lists the gates. No other row waits for the owner: a lead decides and records it in its pull request.
- **Rank.** The rewrite ranks above WeatherOrb and below basalt-ui, whose Issues are raised by hand (his ruling of 2026-11-21). The order is the factory's slate (`factory plan rank`), not a field of a row.
- **Planned ahead, corrected later.** Stages 2 to 4 were written as rows on 2026-11-21, before any code of the rewrite existed. Each has one correction row (`v9-plan-table`, `v9-plan-site`, `v9-plan-launch`): it reads what was measured, fixes the facts of the rows not yet started, notes the ones already running, and changes nothing that still holds.
- **Width before depth.** A row waits only for what it reads. After `v9-room-runtime` the server, the client and the arena's harness run side by side; the site starts after the setup for agents; after the room's shell the rows of the interface each own one directory.
- **The setup for agents comes before features.** `v9-agent-setup` builds on the foundation's output (on master) and does not wait for the foundation's Issue to close, and every row that builds v9's features follows it. Each later row keeps the setup current in its own pull request.
- **The arena's entries are not plan rows.** The owner runs them in sessions of his own, or files them as factory Issues on several labs' seats, the open seat included (ruling of 2026-12-03), one direction each (`ARENA.md`, written by `v9-table-arena`).
- **Text the owner must read is a draft.** Cluster guides, the glossary, comparison pages, `/data`, blog posts and the translated landing pages are merged with `draft: true`: the beta host shows them, production does not until he removes the flag.
- v1 lives on the branch `v1` from the row `v9-freeze-v1` on. One row touches v1 before that: `v9-umami-on-v1` adds a script tag.

## Stages

The rows, their seats and their order: `docs/plan/v9/`. The exit of each stage:

- Stage 1, spine: Playwright passes against the shipped image on a pull request, including a server killed mid-round, and two browsers complete a round on the beta host.
- Stage 2, table: the owner's verdict on the finished room on the beta host.
- Stage 3, site and numbers: every v1 URL answers on the beta host with the new site, and the activation funnel is visible in Umami.
- Stage 4, launch: v1 is gone.

## After launch

Not planned as rows yet, in the order they are likely to come. None changes an existing table or the protocol (`ARCHITECTURE.md`, "Built for what comes next").

1. Webhooks with results: generic, Slack and Teams, with recipes for Zapier, Make and n8n.
2. A route that fills a room's queue with a token any player mints.
3. The embedded room (`?embed=1`, its message protocol, the snippet), then a Jira Forge app around it, with write-back of story points.
4. A Teams tab; Zoom and Meet when asked for.
5. A confidence vote, then dot voting, then the wheel, each with its page on the site.
6. A scheduled two-seat smoke round against production, replacing the old idea of an external monitor.
7. An Azure DevOps extension.
8. Search Console and Bing figures on the statistics page.
9. The room as an installable app (PWA). Asynchronous rounds; further languages, Japanese and Korean first, chosen by the browser languages visitors bring; translated guides; an AI seat.
10. Tracker connections held in the browser, for Linear, GitHub, GitLab and others, only on demand.
11. Elysia 2 stable and Drizzle 1.0 when they ship.
