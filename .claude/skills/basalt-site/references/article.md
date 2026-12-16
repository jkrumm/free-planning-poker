An article or post. Plan the topic and title before writing. Parts and props: `node_modules/basalt-ui/docs/astro.md`.

## Topic

Write three to five candidate titles as a reader types the question. Run at least three phrasings of each through the user's research tool (for example `/research`, `agw research` or a web search). Record what the top results argue, and the gap, in `docs/design/article-<slug>.md`. Never invent a search volume. The register: "Is Agile dead?", "Why still estimate?", "Story points vs hours".

## Title

At most 10 words. It names the question or the claim and holds the phrase a reader searches. No bait without payoff: the first paragraph answers or takes a side, and the last section pays what the title promised. Refused: "X: a guide", "Everything you need to know", a question the article never answers.

## Argument

One claim in the first 60 words. At most three reasons. One honest counter-case, and where it holds. Order: claim, evidence, counter, what to do.

## A visual per section

Every `h2` carries one real visual: a `<Chart>`, a `<DataTable>` or `SiteDataTable`, a `SiteTranscript`, a rendered part, a `SitePicture` shot, or a `<Figure caption="…">`. Read its data at build from a file or the repository; never type it in. Merge or cut a section without one. An article with parts is `.mdx`.

## Article parts

- Lead paragraph: `<Lead>` in MDX; in `.md`, a bold-only first paragraph.
- Pull quote: `<Pull cite="Ada">` in MDX; in `.md`, a `> [!pull]` blockquote, the speaker in a last `> — Ada` paragraph.
- Wider figure: `<Figure width="wide" caption="…">`; around any other block, `<div data-wide>`.

MDX takes them from `siteMdxComponents(labels)`; plain `.md` needs `basaltAstro({ markdown: { copyLabel, copiedLabel } })`.

## Word rhythm

600 to 900 words, a section at most 150, a paragraph at most four lines. Sentences average at most 20 words, with a short one now and then. Headings have at most 6 words and name the thing. No eyebrow labels.

## End with an action

One link or command the reader can run now, not a summary.
