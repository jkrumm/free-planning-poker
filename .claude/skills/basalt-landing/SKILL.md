---
name: basalt-landing
description: Build a page that sells on a basalt-ui site (a landing, product, feature or campaign page, a homepage rework) as three whole pages along one axis, each one identity from hero to close and beside a reference the owner picked, with every claim sourced and the owner's verdict deciding. Not for an article, guide or docs page (basalt-site) or a page inside an app.
when_to_use: Writing or reworking a landing page, product page, homepage, hero, headline or page copy on a basalt-ui site, or a page that is correct and says nothing.
---

An agent's default is the block list in order: header, hero, three cards, questions, call to action. It is correct and says nothing. `basalt-site` keeps the setup, the islands, the head and its Verify steps.

## Order of work

1. `DESIGN.md` (read the taste file it names, if any), the shelf picks in `docs/design/shelf.md` and the note table in `docs/design/verdicts.md` outrank this skill. Read the page's open marks first (`factory mark list --repo <project>`), answer with `factory mark reply`; a new screen or direction is deferred "for the next sitting", as that is his pick of three arms. Plan up to five tours: a tour ends in notes, never a pass.
2. Every round opens with the note table of the last one: each note, and what the round did with it. A note that reads two ways becomes two variants.
3. Name one axis the page can differ on (what the first screen shows, how loud it is, where the product sits). Build three whole pages on `/lab/<page>` along it, each arm in a fresh session, with the pick in the URL.
4. Each arm names the shelf reference the owner picked for its place on the axis: composition, scale and contrast, never words, marks or product pictures, shown beside it in the pick view. A page of his own named as the look is ported value by value; a lint rule refusing a value is waived there (`upstream:<id>`) and reported as a defect.
5. Each arm carries one identity from the hero to the close: a mark, a signature object or texture and one motion, named before the first section is built and visible in every section and the footer. An arm whose sections could swap with another site's has no identity.
6. List every claim on the page beside the line it comes from: a file, a count, a release note. A claim with no source blocks the round. Never invent proof: a logo wall, a testimonial, a rating or a user count nobody can check.
7. Run the computed floors: `basalt-ui shot --film`, `basalt-ui shot detect`, the budgets and reduced motion. It names `cut-text`, `empty-tile` and `lone-tile`; repeat it deployed (`--base`) before a tour. Word counts never gate. Seed believable, varied data and show the product working in the first screen (live, or captured in both schemes).
8. Before a tour, each arm's builder opens the crop of every section at 1440 and 390 in light and dark and fixes what it would not show the owner: a section with default type, a bare card row or a missing state is unfinished.
9. Report arms, claims and floors, then stop. A tour's link is the dev address, where the marks toolbar loads, beside the deployed one, with one line: mark the page and press Send. The owner's verdict passes a page; this skill never scores one or puts one live.

## The image step

The identity sheets (a mark, one display face, a signature object or texture, a background) need pictures. Use the image tool the session has: an image CLI, an MCP server or the user's app. With none, recommend fal's MCP server and write one sentence from `docs.fal.ai/model-apis/mcp` on its sign-in and its pay-per-run price, nothing beyond what that page says. With no tool at all, write the prompts into the page's record and ask.

## Never

- A competitor's screenshot or code in the repository; their shots stay in the gitignored shot folder.
- A part rebuilt in the page when it is missing or refuses a legitimate shape: report it as a defect of basalt-ui.
- Outside code that is not free MIT (paid, or barred from redistribution in a library), in a page or the library: read the LICENSE, not the badge. Port MIT code onto the tokens and `src/ui`, keep its copyright line and permission notice atop the file, name the source file in the commit.
