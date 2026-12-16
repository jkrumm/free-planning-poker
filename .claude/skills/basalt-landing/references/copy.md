Words are written and cut before layout, because a layout built first gets filler to fit its boxes. They go under `## Copy` in the page's record, then into the site's words module (`src/lib/site.ts` or the modules manifest `wordModules` names), never into the page.

## Lengths

- **Headline**: at most 7 words, two lines at 1440. It says what the visitor gets, in their words.
- **Subline**: at most 15 words. It names what only this product does, or how.
- **Section heading**: at most 6 words. **Section text**: at most 30 words. **An answer** in the questions: at most 30 words.
- **The page**: at most 450 prose words. Aim at no more than 80 in any 900 px window; the hard gate is 150 per window and 450 per page. `basalt-ui shot` writes both to `metrics.json` `pages[].words`, and the landing rubric caps a page that goes over the 150 or the 450 limit.
- **Actions**: a verb and its object ("Open a room", "Copy the prompt"), the same words in the hero and the close.

## Headings name the thing

A heading is a product noun or a fact in at most 6 words, never a sentence, never a category, never a quantifier ("Every part working", "at a glance", "everything you need").

| Refused            | Names the thing |
| ------------------ | --------------- |
| Features           | Mobile ready    |
| Why us             | Open source     |
| Integrations       | Works with Jira |
| Pricing            | Free            |
| Every part working | Parts           |

## The swap test

For the headline and subline only, put a competitor's name in front of each. If the competitor could sign it unchanged, it says nothing: rewrite it around what only this product has (the brief's promise). "Build faster with beautiful components" passes for every library.

## Shown, not stated

A claim that a picture or a live part beside it already shows is not written. The page has no figure strip. A number appears only where a reader's decision needs it, generated at build time from the package, the repository or a committed snapshot, never typed.

## Cut

- Words that describe instead of show: "powerful", "seamless", "modern", "beautiful", "robust", "effortless", "next-generation", "revolutionize", "unlock", "supercharge", "game-changing".
- A sentence that repeats the heading, a heading that repeats the headline, a subline that starts with the product's name.
- The shape "Not X. Y." and second-person metaphors ("under your thumb", "at your fingertips"): `basalt/site-copy` finds them.
- A small mono label above every heading (`basalt/no-eyebrow` finds it), and numbered section markers (01, 02, 03).
- Questions nobody asks: each question in the list is an objection from the brief.

## Record

Under `## Copy`, one line per string: where it sits (hero title, section 2 heading, close action), the words, and for a claim the evidence object beside it. Count the words of the headline and the subline on the same line.
