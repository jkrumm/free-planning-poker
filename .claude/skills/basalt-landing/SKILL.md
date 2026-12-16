---
name: basalt-landing
description: Build a page that sells on a basalt-ui site (a landing, product, feature or campaign page, a homepage rework) in five phases: brief, one concept, copy, a build over seeded data with the real product as a live picture, and a judge of the rendered page.
when_to_use: Writing or reworking a landing page, product page, homepage, hero, headline or page copy on a basalt-ui site, or a page that is correct and says nothing. Not for an article, guide or docs page (basalt-site) or a page inside an app.
---

A page that sells is judged by what a stranger understands in five seconds and whether they see the product working. The default an agent writes is the block list in order: header, hero, three cards, questions, call to action. It is correct and it says nothing, so this skill puts three phases in front of the build. `basalt-site` keeps the setup, the islands, the head and its Verify steps; this skill decides what the page says and shows.

Each phase leaves its section in the page's record, so a reviewer can see which phase failed: `docs/design/landing.md` for the home page, `docs/design/landing-<slug>.md` for any other page that sells, one file per page. Start a phase only when the section before it is filled. When a phase sends you to a reference, read the whole reference first.

## Posture

This page persuades: one promise, the real product shown large, one bold element that belongs to this product, motion that shows the product working. It still keeps tokens only, both color schemes, contrast, logical properties, no module script outside an island, the budgets and reduced motion. `DESIGN.md` narrows this where it says so.

## 1. Brief: `## Brief`

Read `references/brief.md`. Read the owner block at the top of the reference first: a line there outranks every rule of this skill. Fill every field with evidence from the repository, the product and its docs, never from what such products usually say. Ask the user at most three questions in one message, each with your default; then go on with the defaults, marked `(default)`. No markup while a field is empty.

## 2. Concept: `## Concept`

Read `references/concept.md`. Write one thesis with its two ASCII first screens; write three only when the user asked for variants. The skeleton "text left, small picture right, three equal cards" is refused.

## 3. Copy: `## Copy`

Read `references/copy.md`. Write and cut every word before layout: a headline of at most 7 words, a subline of at most 15, a section heading of at most 6 and its text of at most 30. Headings name the thing, claims are shown, not stated, and the swap test (a competitor could not sign it) applies to the headline and subline only. The words go into the site's words module, never into the page.

## 4. Data and build

Read `references/patterns.md`. Seed the data: a typed fixture in the site's own module, varied and believable (no two rows share a figure), counts generated from the package or the repository. Give each section a pattern whose entry condition the product meets, then build it from the shipped part the table names (`basalt-ui docs <Part>` before the first prop). The first screen holds a live product picture (a live part in an island, running only while on screen and still under reduced motion) or, when the product cannot run, a capture in both schemes. No code with its result. A part that is missing or refuses a legitimate shape is a defect of basalt-ui: report it, never rebuild it in the page.

## 5. Judge: `## Critique`

Read `references/critique.md`. Shoot with `--film`, read the measured gates (words, motion) before calling the reviewer, then run the five-second test and the reviewer as the reference says. The reviewer's score is a floor, never the pass.

## Done when

- The page's record holds a filled brief, the concept (with variants: three and the choice), the copy and one line per critique round.
- The last round scores 70 or more with no gate hit (the floor, which blocks a page and never ships one), words and motion gates pass, and four of five fresh agents pass the five-second test. The owner's verdict passes the page: report the score and the first screens and stop; never put a page live on its score. After four rounds under 70, report the score, the lowest axis and what the product lacks, never a fifth round.
- The `basalt-site` Verify steps pass.

## Never

- Invented proof: a logo wall, a testimonial, a rating, a user or download count nobody can check. It scores the page 0.
- Putting a page live on its score: the owner's verdict passes it.
- Any rule broken under Rules the labs proved in `references/patterns.md`.
- A pattern whose entry condition the product does not meet, or one of the refused patterns in `references/patterns.md`.
- A competitor's screenshot or copied code in the repository; competitor shots stay in the gitignored shot folder.
- A stop hook or a background loop for the critique: each round is the commands in `references/critique.md`, run by you.
