# apps/site content rules

Read on reach from `apps/site/AGENTS.md`: the rules for the site's comparisons, glossary and guides. Moved verbatim from that file; nothing else changed.

## The comparisons

`src/content/vs` holds at most seven pages (`src/lib/vs.test.ts`). The landing page's table takes the source and the day of each cell from the one fact per page that names its `column` (`vsColumns`), so those facts are read on the same day as our own cells (`src/data/compare-ours.ts`). The frontmatter is `vsSchema`: the tool and its `origins` (the address prefixes that count as its own pages), `checked`, and `facts`, each with a claim, its `source`, the day it was `read`, `ours` and who is `ahead`. Exactly one fact per page is marked `difference: true`: the limit `/vs` shows for that tool beside ours (`components/comparison-index.astro`), the same fact in every language. Read every fact on the day from the tool's own page (`agw web read <url> --ask ...`), never from memory or `docs/v9/research`; the body repeats no fact the table lacks. Our side is what 9.0.0 does per `docs/v9/UX.md`, no planned feature; no logo, no screenshot. Before publishing, re-read every source and move `checked`, `updated` and each `read` together.

## The glossary

`src/content/glossary` holds at most 15 terms (`src/lib/glossary.test.ts`); the title is the term, and the first sentence of the body must contain it. Each entry holds at least 200 words before `## Sources` (about 250, with a worked example), and its sources carry the day they were read. A link from one entry to another goes through `visibleEntry` in `src/lib/entries.ts`: frontmatter `related` and `guide` become links only where the target is shown in the build, so no published page links a draft and a missing cluster page leaves no broken link. `guide` names a cluster entry id of `guideClusters` (`src/lib/entry-schema.ts`). DefinedTerm and DefinedTermSet are `components/schema/defined-term*.astro` over typed builders; the JSON-LD serialiser is `components/schema/json-ld.ts`.

## The guides

`src/content/pillar/guide.md` is the one entry of the `pillar` collection, read through `pillarEntry`; `guide.astro` keeps v1's anchor `master-the-art-of-planning-poker`. Every language is `components/guide/chapters.astro`, its text `pillar/<locale>/guide.md`. The chapters' plan and claims are `docs/design/guide.md`. In the text:

- Each h2 is a chapter, and `<!-- stage:<name> -->` ends the part above it and says which stage stands with it (`lib/guide-chapters.ts` splits the rendered HTML, `chapters.astro` draws the stage). Every sentence stays in the Markdown, so the twin `/guide.md` has it; the words inside a picture are `src/strings.guide.<locale>.ts` (`strings.guide.ts`). A translation has the same h2 and h3 in number and level: the page gives them the English ids (`withHeadingIds`), so every anchor is the same in every language.
- One of our own figures is a token, `{{agree-7}}`, filled from `src/data/figures.json` by `lib/guide-figures.ts`; an unknown token fails the build. A deck's cards are `{{deck-t-shirt}}` and its like: the last line of the deck's text, which the page draws as cards.
- An h2 that is renamed or dropped goes into `formerGuideAnchors` with the chapter that now holds its subject: v1, the landing page and the translations link the old ids.
- Chapter 1's game is the landing page's (`client:interaction`), chapter 2's table its `Stage` in the size `story`: a change to either shows on both pages.

A guide or post never types a figure of `figures.json` (`test/figures.site.test.ts`): an `.mdx` imports it from `src/lib/guide-figures.ts` and prints `guidePeriod` with it, the pillar guide names it as a token (above), and a `.md` cluster page or post cannot show one.

Cluster pages are `src/content/guides/<slug>.md` at `/guides/<slug>`; the slugs are `guideClusters`, and renaming one loses links. Pages link each other through `visibleEntry`; the one link in a Markdown body is a cluster page's two to four glossary terms, where it first uses them, in every language (`](/glossary/<id>)`, `src/lib/guides.test.ts`); `guide.astro` lists the glossary terms under the text. A cluster page follows `docs/v9/UX.md` and dates its sources.

## How it is built (`/how-it-is-built`)

`src/pages/how-it-is-built.astro` with `src/components/story`; what it is for and where its claims come from is `docs/design/how-it-is-built.md`. English only (`englishOnly` in `scripts/translation-status.ts`).

- **A figure is never typed into a sentence.** It is an entry of `src/data/story.ts` with the file it was measured in and that file's own words, and the sentence of `src/strings.story.en.ts` holds `{name}` (`{name:word}` for a count as a word). `story.test.ts` finds each quote in its file: when it fails, read the evidence again and change the page, never the quote alone.
- **The two islands run the room's own code:** `room.ts` the rules (`@fpp/room-core/rules`), `play-session.ts` the simulator. `simulator.tsx` imports only types of the simulator, because the whole of it (49 kB gzip) belongs in the worker, which the first click starts.
- **The opening session** (`OPENING_SESSION`) is played at build time. A change to the bots, the network or the checker in room-core changes every session: `session.test.ts` says when the number no longer shows a server swap, all three faults of the network and a failure under the planted bug, and another number is needed.
- The frame of the page (opening, bar, numbered chapters, text beside its stage) is `components/chapter-frame.module.css`, shared with the guide: a change there shows on both.

## Documentation (`src/content/docs`)

The user documentation at `/docs`, published without a draft step in English. A language shows its own pages at `/<lang>/docs` and `/<lang>/docs/<slug>` (`src/pages/[lang]/docs`, `docsPaths` in `src/lib/section-paths.ts`) once a translation sits in `src/content/docs/<lang>/`: a draft on the beta host until the language is published, with its index words in `src/strings.docs-index.<lang>.ts` and no search. The contributor's documents stay in this folder of the repository.

- **One page per directory of `apps/room/src/features`**, named by its `feature` field, plus `getting-started` and `table`. A new room feature adds its page in the same pull request (`src/lib/docs.test.ts`). `order` places a page in the index and between its neighbours.
- **The index** (`/docs`) groups the pages by what a reader came to do (`src/strings.docs-index.ts`): the first page by `order` is the start card, a page in no group lands in the last group, so a new page is never lost; add it to a group in the same change.
- **Written from the product on the beta host.** Where it differs from `docs/v9/UX.md`, correct `UX.md`.
- **Screenshots are committed copies** of `make ui-shots` output (English) as WebP in `public/docs/img`: the site's build and deploy have no Docker, and the pictures need the pinned container. Each has a light file (`<name>.webp`, the one the Markdown names) and a dark one (`<name>-dark.webp`); a wide one also has the phone's own screen in both (`<name>-phone.webp`, `<name>-phone-dark.webp`), because its labels cannot be read at 390 px. `scripts/docs-pictures.ts` holds which case and crop each comes from and writes all of them with `data/docs-pictures.json`: run `make ui-shots`, then `bun apps/site/scripts/docs-pictures.ts`. A screen no baseline holds is a case of `DOCS_CASES` in `apps/room/test/ui/cases.ts`. In the Markdown write a picture as `<figure><img src alt width height loading="lazy" /></figure>` on one line; `components/docs/doc-pictures.astro` draws it through `SitePicture`, by scheme and width (`lib/docs-pictures.test.ts`).
- **Search** is basalt-ui's `basaltSearch()` (`astro.config.ts`) over Pagefind (pinned in `apps/site/package.json`, its optional peer): it indexes the built HTML, splits its index into files the browser fetches on demand and needs no server. It writes `/pagefind` at the end of a build with five values of the `type` filter: `docs`, `guide` (the pillar and its cluster), `blog`, `glossary` and `vs`; a section's index page is left out, and a page's navigation is marked `data-pagefind-ignore`. English only. The reader of the index is the header's search, basalt-ui's `SiteSearch` (`src/layouts/base.astro`, words in `strings.search`), on every page but the landing pages: a button, Cmd or Ctrl K, or `/` opens a palette with a filter per type, and Pagefind's files are asked for only once the reader reaches for it. A result links the built `.html` file, which the edge redirects to the clean address.

## Figures

The pictures that open the guides, terms and posts are crops of `make ui-shots` output (the result cases, `STATES=result--`, and `STATES=round--voting-9--1280`) as WebP in `apps/site/public/figures/<id>-light.webp` and `-dark.webp`, ids in `src/lib/figures.ts`, words in `strings.article.figures`. Refresh one with `cwebp -q 82 -crop <x> <y> <w> <h> apps/room/ui-shots/<case>.png -o …` (split and agreement: 1280x800 crop `60 55 1150 700`; result card: `848 233 350 400`). `figure` in an entry's frontmatter names its picture; a comparison has its table instead.
