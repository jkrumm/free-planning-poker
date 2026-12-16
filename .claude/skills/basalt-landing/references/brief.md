The brief decides what the page says before anything is drawn. It goes under `## Brief` in the page's record (`docs/design/landing.md` for the home page) as a table of the fields below, every row filled (the example at the end).

## What the owner has said

Read these before the fields. A line here outranks every rule of this skill; where one contradicts a rule, follow the line.

- 2026-12-14: "Agents always build so much text everywhere and these sloppy titles -> fix in our frontend skills too." Text is cut to about 80 words a screen and 450 a page.
- 2026-12-14: the figure strip is "Unnecessary KPIs" and "nobody writes or looks at code anymore": no proof strip, no code as the hero's proof.
- 2026-12-14: "professional, well animated" is the aim and "text, text, text" the failure.
- 2026-12-15 (round 3 review): a big line over a smaller line in a narrow column is wrong; so is a name such as "Every part working"; every chart and sparkline has a tooltip; sections get room; the light follows the pointer; the picture of the product is live.
- 2026-12-16: "we're on a good trajectory". His verdict passes a landing page; the rubric score is a floor.

## Fields

Each field: what it holds, then the evidence it needs.

- **Audience**: who arrives, in their own words: role, team, what they build. Evidence: the README, the docs' first page, issues and discussions, the product's own users.
- **Job**: what they want done, not what the product is. Evidence: a sentence a user wrote, or the task the docs' first guide walks through.
- **Alternative today**: what they use now instead: a competitor, a stack of tools, a spreadsheet, nothing. Evidence: named products or tools; the page competes with this, not with "no product".
- **Promise**: one sentence a competitor cannot sign. Evidence: the one capability or property only this product has, and where it lives in the code or the docs.
- **Proof objects**: three real things the page shows: a capture, a live part, a transcript, a measured number with its command, a dated comparison. Evidence: each one's source, the route or file it is shot from, the command that prints the number.
- **Objections**: three to five reasons a visitor would not start. Evidence: issues, questions in the docs, the product's real limits (age, size, licence, scale).
- **One action**: the single thing the page asks for, and its secondary link. Evidence: the install command, the sign-up route or the demo URL that exists today.
- **Not for**: who should leave, said plainly. Evidence: the product's real limits.
- **Must not claim**: numbers and words the page cannot back. Evidence: none can exist; anything not generated from the package, the repository or a committed snapshot goes here.

A field with no evidence stays empty and blocks the concept. A promise a competitor could sign ("fast", "simple", "modern", "for teams") is empty too. A field the owner block answers is filled from it.

## Where to look

In this order, and stop when the field is filled: the product's README and package description, its docs, its changelog and release dates, its routes and screens (run it or read its pages), issues and discussions, the repository's own design record (`DESIGN.md`, `docs/design/`). Read competitors' pages only for the alternative and the swap test, never for words.

## Questions to the user

At most three, sent once, in one message, each with the default you will take: the fields nothing in the repository answers. Audience, promise and the one action are the usual three. Then go on: a field you took a default for ends in `(default)`, and the user overturns it later in one edit. Never ask about a look, a font or a color: those are `DESIGN.md`'s and the tokens'.

## Example

| Field                 | Content                                                                                             |
| --------------------- | --------------------------------------------------------------------------------------------------- |
| **Audience**          | a developer who runs estimation meetings for a remote team of four to ten                           |
| **Job**               | estimate a sprint's stories in one call without anyone signing up                                   |
| **Alternative today** | paid estimation plugins inside the tracker, or hands raised on video                                |
| **Promise**           | a room opens with one link, no account, and keeps no data after the session `(default)`             |
| **Proof objects**     | the room at 1440 and on a phone mid-vote; the reveal as a live island; the privacy page's data list |
| **Objections**        | "is it really free", "will my team need accounts", "what happens to our stories"                    |
| **One action**        | open a room; second link: how it works                                                              |
| **Not for**           | teams that need tracker sync or reporting                                                           |
| **Must not claim**    | user counts, ratings, "trusted by"                                                                  |
