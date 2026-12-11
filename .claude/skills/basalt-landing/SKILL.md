---
name: basalt-landing
description: Build a page that sells on a basalt-ui site (a landing, product, feature or campaign page, a homepage rework) in five phases: brief, three concepts, copy, a build from the shipped parts with the real product as the picture, and a critique of the rendered page until it scores.
when_to_use: Writing or reworking a landing page, product page, homepage, hero, headline or page copy on a basalt-ui site, or a page that is correct and says nothing. Not for an article, guide or docs page (basalt-site) or a page inside an app.
---

A page that sells is judged by what a stranger understands in five seconds and whether they see the product working. The default an agent writes is the block list in order: header, hero, three cards, questions, call to action. It is correct and it says nothing, so this skill puts three phases in front of the build. `basalt-site` keeps the setup, the islands, the head and its Verify steps; this skill decides what the page says and shows.

Each phase leaves its section in the page's record, so a reviewer can see which phase failed: `docs/design/landing.md` for the home page, `docs/design/landing-<slug>.md` for any other page that sells, one file per page. Start a phase only when the section before it is filled. When a phase sends you to a reference, read the whole reference first.

## Posture

This page persuades: one promise, the real product shown large, one bold element that belongs to this product, motion that shows the product working. It still keeps tokens only, both color schemes, contrast, logical properties, no module script outside an island, the budgets and reduced motion. `DESIGN.md` narrows this where it says so.

## 1. Brief: `## Brief`

Read `references/brief.md`. Fill every field with evidence from the repository, the product and its docs, never from what such products usually say. Ask the user at most three questions in one message, each with your default; then go on with the defaults, marked `(default)`. No markup while a field is empty.

## 2. Concept: `## Concept`

Read `references/concept.md`. Write three theses that differ in what they claim and in how the first screen is composed, each with an ASCII first screen at 1440 and at 390. Choose one with its reason, or build each at its own route when variants were asked for. The skeleton "text left, small picture right, three equal cards" is refused.

## 3. Copy: `## Copy`

Read `references/copy.md`. Write and cut every word before layout: a headline of at most 12 words, a subline of at most 25, every heading a claim that fails the swap test (a competitor could not sign it), every claim with its evidence object. The words go into the site's words module, never into the page.

## 4. Build

Read `references/patterns.md`. Give each section a pattern whose entry condition the product meets, then build it from the shipped part the table names (`basalt-ui docs <Part>` before the first prop). The first screen holds the real product: a capture in both schemes, a live part in an island, or code with its true result. Every figure is generated at build time from the package, the repository or a committed snapshot; a typed count rots. A part that is missing or refuses a legitimate shape is a defect of basalt-ui: report it, never rebuild it in the page.

## 5. Critique: `## Critique`

Read `references/critique.md`. Shoot the built page with `basalt-ui shot` and its `--landing` flag (the whole command is in the reference), run the five-second test with fresh agents on the first-screen crops, have the `basalt-site-reviewer` score the round, fix the lowest axis first and shoot again: four rounds at most. You never score your own page.

## Done when

- The page's record holds a filled brief, three concepts with the choice, the copy and one line per critique round.
- The last round scores 80 or more with no gate hit, and four of five fresh agents pass the five-second test. After four rounds under 80, report the score, the lowest axis and what the product lacks to reach it (a capture, a proof object), never a fifth round.
- The `basalt-site` Verify steps pass.

## Never

- Invented proof: a logo wall, a testimonial, a rating, a user or download count nobody can check. It scores the page 0.
- A pattern whose entry condition the product does not meet, or one of the refused patterns in `references/patterns.md`.
- A competitor's screenshot or copied code in the repository; competitor shots stay in the gitignored shot folder.
- A stop hook or a background loop for the critique: each round is the commands in `references/critique.md`, run by you.
