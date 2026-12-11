Words are written and cut before layout, because a layout built first gets filler to fit its boxes. They go under `## Copy` in the page's record, then into the site's words module (`src/lib/site.ts` or the modules manifest `wordModules` names), never into the page.

## Lengths

- **Headline**: at most 12 words, two lines at 1440. It says what the visitor gets, in their words.
- **Subline**: at most 25 words. It names what only this product does, or how.
- **Section heading**: at most 8 words. **Section text**: at most 40 words. **An answer** in the questions: at most 40 words.
- **Actions**: a verb and its object ("Open a room", "Copy the prompt"), the same words in the hero and the close.

## Headings are claims

A heading states what the visitor gets or what is true, never a category.

| Category (refused) | Claim                                             |
| ------------------ | ------------------------------------------------- |
| Features           | Every page your app needs is already built        |
| Why us             | Your agent's next page fails lint before it ships |
| Integrations       | Works with the tracker you already have           |
| Pricing            | Free, with no account and no limit on rooms       |
| Security           | Your stories leave the room when the session ends |

## The swap test

Put a competitor's name in front of every headline, subline and heading. If the competitor could sign it unchanged, it says nothing: rewrite it around what only this product has (the brief's promise). "Build faster with beautiful components" passes for every library; "Your agent's next page fails lint before it ships" passes for one.

## The evidence rule

Every claim has its proof beside it in the same section: a number with its source, a name, code, a transcript or a rendered part. A claim with nothing beside it is cut, not softened. A number is generated at build time from the package, the repository or a committed snapshot, with its source on the page; a typed count goes stale on the next release.

## Cut

- Words that describe instead of show: "powerful", "seamless", "modern", "beautiful", "robust", "effortless", "next-generation", "revolutionize", "unlock", "supercharge", "game-changing".
- A sentence that repeats the heading, a heading that repeats the headline, a subline that starts with the product's name.
- A small mono label above every heading, and numbered section markers (01, 02, 03).
- Questions nobody asks: each question in the list is an objection from the brief.

## Record

Under `## Copy`, one line per string: where it sits (hero title, section 2 heading, close action), the words, and for a claim the evidence object beside it. Count the words of the headline and the subline on the same line.
