# Lab slot calm

The calm end of the 2026-12-20 sitting's axis (how playful the first screen is), at `/lab/calm` on the beta host only. Brief: `brief-calm.md` of the planning session. Reference: P-06, Linear (shelf F-45): composition, scale and contrast only.

## What it is

- **First screen.** The white chip of v1, one headline flush left at masthead size ("Free planning poker in one link"), the owner's promise as the lead, "Start planning" to `/room/new`, and three facts as quiet chips on the right of the action row, where Linear sets its one pill. The landing's game (`components/landing/game.tsx`, imported) stands under it at full width in a quiet frame, drawn at its design size from 1440 wide, its top already in the first screen at 1440 × 900 and at 390 × 844.
- **Below it.** One bento of what the room does, eleven tiles, the result card large (`components/landing/shot.tsx`, imported). Nothing else: no FAQ, no comparison, no figures, no close.
- **Scheme.** The page's own canvas in both schemes; no night band, no gradient. Dark paints basalt's canvas.
- **Motion.** The copy rises and the frame arrives once on load (0.8 s and 1.2 s, the basalt scale), inside `prefers-reduced-motion: no-preference`. No loop, so no pause control.
- **Files.** `apps/site/src/components/lab-calm/` (`page.astro`, `calm.module.css`) and `apps/site/src/strings.lab-calm.ts`. The game's words and the demo room are the landing page's (`strings.landing.en.ts`, `game`, `demo`, `play`), passed through the slot's strings so the island says what it says on the landing.

## Claims and their sources

|Claim on the page|Source|
|-|-|
|The simplest way to run planning poker (the promise)|the owner, 2026-12-20, `docs/design/verdicts.md` v1|
|No sign-up; share the link and play; one link seats the team|`docs/v9/UX.md:11-14` ("no account"); `apps/site/src/content/docs/invite-and-lock.md`|
|Free, and it stays free|the owner, 2026-12-20 ("wir sind und bleiben kostenlos"); `docs/v9/UX.md:12` ("nothing paid")|
|30 players a room|`docs/v9/UX.md:12`|
|No cap on rounds (or rooms), no ads|`docs/v9/UX.md:12`|
|Open source; Source on GitHub|the repository, https://github.com/jkrumm/free-planning-poker|
|We do not set a cookie, so there is no banner|`docs/v9/UX.md:14`; wording as `apps/site/test/legal.site.test.ts` allows|
|The result card: who played which card, the average, who explains first|the landing's result tile (`strings.landing.en.ts`, `features.result`), drawn by the room's own table|
|Topics by paste: ticket keys or links, or a tracker's CSV export|`apps/site/src/content/docs/topics.md:22`; `packages/room-core/src/paste.ts`|
|Flexible decks: Fibonacci, T-shirt sizes, powers of two or your own|`apps/site/src/content/docs/settings.md:24,33`|
|Reactions|`apps/site/src/content/docs/settings.md:3`|
|Password-protected rooms; the invite link carries the password|`apps/site/src/content/docs/invite-and-lock.md:16-26`|
|Markdown and CSV summary, every topic with its final value|`apps/site/src/content/docs/summary.md:3,22`|
|Spectators; remove a seat that left|the landing's "Spectators" tile; `apps/site/src/content/docs/join-and-leave.md:16`|
|Six languages; the room follows the browser language|`packages/i18n`; `src/data/landing-languages.ts`|

Not claimed: "the only", "GDPR compliant", "no personal data", "anonymous", "no tracking", 100 players, any user count, rating, logo or testimonial, v1's figures, "latest release". No competitor is named.

## Floors (2026-12-20)

- `basalt-ui shot /lab/calm.html --dist dist/beta --out shots-calm --landing /lab/calm.html --film`: 46 shots, 0 failed.
- `basalt-ui shot detect --out shots-calm`: no findings, score 100. Two rounds before it: the game's votes table at the 0.9 zoom step put its sort buttons under the 24 px hit floor (fixed by widening the page to 82.5rem, so the lying table draws at zoom 1 from 1440 wide), the GitHub link stood 19.5 px tall, and the frame's radius sat within 3 px of the tray's (the frame's padding is now at least the radius, and on a phone the tray stands alone).
- Film: three load animations, none looping; nothing moves on scroll.
- Word counts: headline 6 words, lead 22.

## Upstream

Nothing filed.
