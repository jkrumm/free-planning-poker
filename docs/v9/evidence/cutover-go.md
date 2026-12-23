# Cutover go: switch production to v9 on a Saturday

**Verdict, owner, 2026-12-23: no longer applies.** "I will coordinate that and we do not plan a scheduled switch already." No date is set; plan row `v9-cutover` became a gate, so its own Spec asks him for the go when he starts the window. The page below is the Spec as submitted.

## Build

This page asks for one thing: your go for the weekend switch. **Your verdict is the start signal.** Give it at the start of the Saturday window you choose; the factory then files `v9-cutover` with its next planning pass, usually within minutes, and its lead runs `docs/v9/CUTOVER.md` step by step, rolling back at the first failed check. A verdict with notes is not the start signal: I fold the notes in and ask again. I wait for your verdict and change nothing in production before it.

Rehearsed on the beta host on 2026-12-23 with a real production dump (`docs/v9/evidence/cutover-rehearsal.md`): the import took 40 s, every one of v1's 5,150 addresses answered with its room, an imported room opened under its old number and a two-seat round completed there. The beta keeps that import. Left out on purpose: a notice inside v1 (see Decided) and the smoke tests on the apex.

## Decided

- No notice in v1 before the freeze: it would need a push to the branch `v1`, which restarts the frozen server, and no Saturday saw a round in a year. Revert: a notice pushed to `v1` before the window.
- The DNS step is one vps target, `make fpp-apex-dns` (one Cloudflare batch, so the apex is never without a record). Revert: `git revert d0e34e8` in vps.
- Every v1 address is checked by `make v1-addresses`, run on the VPS through Traefik so no edge rate limit applies and no room name leaves the host. Revert: `git revert` of its commit.
- The door now routes Kuma's apex monitor `FPP v9 - HTTP`; the old route named a monitor that does not exist. Revert: `factory door route-remove --source kuma --monitor "FPP v9 - HTTP"`.
- The smoke tests stay off the apex, because their config refuses production; the two-browser round in step W11 covers them. Revert: none needed.
- The runbook lands on master before your verdict, because `v9-cutover` reads it from there within minutes of the go. It holds docs and two check targets and changes nothing in production. Revert: `git revert`.

## The window

**The window is about 35 minutes.** For about 10 of them nobody can play: v1 is frozen until DNS has moved to v9.

| Step | Measured |
|-|-|
| Pause v1's server monitor | not rehearsed, ~2 min |
| Freeze v1 (read-only, server stopped) | not rehearsed, seconds |
| Dump, dry run, replace import | 40 s |
| Traffic figures, every v1 address | under 1 s, 40 s |
| `fpp-api` as production (no beta flag, apex first) | not rehearsed, ~2 min |
| DNS of apex and `www` to the tunnel | seconds + up to 5 min TTL |
| Site routes on the apex | 2 to 3 min |
| Edge checks, `noindex` | ~1 min |
| verify-v9, parity, addresses, one real round | 1 s, 62 s, 40 s, ~2.5 min |
| Monitors and the `fpp.day.low` alert | not rehearsed, ~10 min |

## What you do yourself

- Now: read the privacy page, https://next.free-planning-poker.com/privacy.
- At the start of the window: give the verdict here.
- After the switch: Search Console and Bing on the apex, with the sitemap `https://free-planning-poker.com/sitemap-index.xml`. The Google verification TXT records stay in place.
- Vercel: nothing in the window. The project stays as the rollback for 14 days; its removal is `v9-v1-hosting-end`.
- No page is held back as a draft (checked 2026-12-23), so there is nothing to publish first.

## Open choices

Defaults apply if you say nothing.

1. Which Saturday: default the first Saturday after your go (no round was revealed on any Saturday in the last 52 weeks).
2. The donation link in the footer goes to PayPal (`apps/site/src/lib/site.ts`): default keep it.

<details><summary>Drill: how fast a break reaches the queue</summary>

| Break | Minutes |
|-|-|
| API stopped | 14 (Kuma, then the door's 10-minute grace) |
| `fpp-api` cut from Postgres | 63 through the hourly error alert (Issue 10031, after submission); Kuma's 14 fell into the open Issue of the stop |
| Error in two tabs | pending: that alert is evaluated once a day |
| Failing job | not possible without a code change: an outage is waited out, only a bug fails |
| Feedback message | at the door within 1 s; screened out because its text said "ignore" |

</details>
