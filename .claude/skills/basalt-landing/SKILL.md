---
name: basalt-landing
description: Build a page that sells on a basalt-ui site (a landing, product, feature or campaign page, a homepage rework) as three whole pages along one axis, each one identity from hero to close and beside a reference the owner picked, with every claim sourced and the owner's verdict deciding. Not for an article, guide or docs page (basalt-site) or a page inside an app.
when_to_use: Writing or reworking a landing page, product page, homepage, hero, headline or page copy on a basalt-ui site, or a page that is correct and says nothing.
---

An agent's default is the block list in order: header, hero, three cards, questions, call to action. It is correct and says nothing. The owner's picks decide this page. `basalt-site` keeps the setup, the islands, the head and its Verify steps.

## Order of work

1. `DESIGN.md`, the owner's shelf picks in `docs/design/shelf.md` and his note table in `docs/design/verdicts.md` outrank this skill. His open marks on the page (`factory mark list --repo <project>`) are read first and answered with `factory mark reply`; a mark that asks for a new screen or direction is answered deferred, "for the next sitting": a new page or direction is his pick of three arms. Plan for up to four tours: a tour ends in notes, never in a pass.
2. Every round opens with the note table of the last one: each note, and what the round did with it. A note that reads two ways becomes two variants.
3. Name one axis the page can differ on (what the first screen shows, how loud it is, where the product sits). Build three whole pages on `/lab/<page>` along it, each arm in a fresh session so they do not copy, with the pick in the URL. Three first screens read as too little effort: the sections below the hero are where an arm shows its identity.
4. Each arm names one shelf reference the owner picked for its position on the axis. It takes composition, scale and contrast from it, never words, marks or product pictures. The pick view shows each arm beside its reference.
5. Each arm carries one identity from the hero to the close: a mark, a signature object or texture and one motion, named before the first section is built and visible in every section and the footer. An arm whose sections could swap with another site's has no identity.
6. List every claim on the page beside the line it comes from: a file, a count, a release note. A claim with no source blocks the round. Never invent proof: a logo wall, a testimonial, a rating or a user count nobody can check.
7. Run the computed floors that exist today: `basalt-ui shot --film`, `basalt-ui shot detect`, the budgets and reduced motion. Word counts are findings to report, not gates. Seed believable, varied data and show the real product working in the first screen (a live part in an island, or a capture in both schemes).
8. Before a tour, each arm's builder opens the crop of every section at 1440 and 390 in light and dark and fixes what it would not show the owner: a section with default type, a bare card row or a missing state is unfinished. Report an arm only when every section is.
9. Report the three arms, the claim list and the floors, then stop. The owner's verdict passes a page; this skill never scores one or puts one live.

## The image step

The identity sheets (a mark, one display face, a signature object or texture, a background) need pictures. Use the image tool the session has: an image CLI, an MCP server or the user's app. With none, recommend fal's MCP server and write one sentence from `docs.fal.ai/model-apis/mcp` on its sign-in and its pay-per-run price, nothing beyond what that page says. With no tool at all, write the prompts into the page's record and ask.

## Never

- A competitor's screenshot or copied code in the repository; competitor shots stay in the gitignored shot folder.
- A part rebuilt in the page when it is missing or refuses a legitimate shape: report it as a defect of basalt-ui.
- Outside code that is not free MIT (paid, or barred from redistribution in a library), in a page or the library: read the LICENSE, not the badge. Port MIT code onto the tokens and `src/ui`, keep its copyright line and permission notice atop the file, name the source file in the commit.
