A page picks each section's pattern by what its product can show, never by taste. **Needs** is the entry condition: without it the pattern looks empty, so pick another. All parts come from `basalt-ui/static`; run `basalt-ui docs <Part>` before writing a prop.

## Sections

Each line: the pattern, what it needs, and the part it is built from.

- **Hero, product in frame**: promise, two actions, a full-width product surface cut by the fold. Needs a real capture in both schemes, about 60 % of the first 900 px. `SiteHero` `layout="stacked"` or `"centered"` with `bleed`, its `media` a `SiteWindow` (`crop`) around the capture.
- **Hero, the product itself**: needs a part a visitor can use at once, whose use is the action. `SiteHero` with an island in `media`, `client:idle`.
- **Hero, prompt bar**: needs one paste-ready prompt for a coding agent, tried on an empty repository. `SiteHero` with the prompt in a `SiteCodeBlock` among its children, given `action="Copy the prompt"`: a filled, always visible copy button is the page's one action (the block's icon button shows on hover only). The header's action points at the prompt or is left out.
- **Hero, code and result**: needs at most eight lines of code and their true render. `SiteHero` `layout="split"`, its `media` the code beside its render in a `SiteWindow`.
- **Hero add-ons**: an announcement `pill` for dated news with its link, never a slogan; the friction line ("No account needed") is `note`.
- **Proof strip**: four checkable facts in one row under the hero (licence, last release and date, a measured budget, a count generated at build), each with its source. `SiteFacts`; `count-up` on a figure in view at load.
- **Claim and picture**, alternating: three to five claims, each with a different picture at least half the width. `SiteSplit`, `side` alternating. In an Astro page the picture is `<Fragment slot="media">`, never `media={…}`.
- **Sticky story**: one flow of three to five steps, a stage per step that also reads stacked. `SiteStory` and `SiteStoryStep`.
- **Bento**: three to six unequal tiles for capabilities of unequal weight, each a real part cropped to its detail, one tile carrying the weight. `SiteBento` (`joined` for claims that belong together) and `SiteFeature` (`figure` for a number with its source, `href` for a tile that links).
- **Tabs over one stage**: several page kinds of one product, each tab a whole page. `SiteTabs` and `SiteTab`, each tab a `SiteWindow`.
- **The product on a phone**: a real phone capture. `SitePhoneFrame`.
- **A run on the page**: a command, what it printed and how it ended, recorded from a real run: findings with their rule and fix, an exit chip. `SiteTranscript` in a `SiteWindow`; `reveal` for a hero.
- **Dated comparison with losses**: a source and a date per cell, one column where others lead. `SiteComparison`.
- **Measured table**: a command beside it that reproduces each number. `SiteDataTable`.
- **Questions**: five to eight objections from the brief, answers under 40 words. `SiteQuestionList`.
- **Close**: the hero action again in the same words, one line that removes the last risk, nothing else on the band. `SiteCallToAction`.
- **Navigation**: up to six items flat and one filled action at the end; a menu only for an area of four or more pages; on a phone the action shows without scrolling. `SiteHeader`.
- **Footer**: brand line, three or four link columns, the licence as the package states it, the source. `SiteFooter`.
- **Changelog teaser**: the last three releases, date first, notes a reader understands. `SiteChangelog`.
- **Article index**: three or more articles; one featured, then rows of date, title and two lines. `SitePostList`.

## A section of your own

`SiteSection` (`title`, `description`, `id`, the body as children at the frame's full width) draws the blocks' heading and frame, never a copy of their classes: a full-width table, a tour over `SiteTabs`, a close (`SiteSplit` squeezes a wide body into its media column). A section with no heading takes `BLOCK_FRAME` itself. A title past 30 px is `text-headline` (40 px) below `@wide:`, `text-hero` (52 px) or `text-masthead` (72 px) from `@wide:` up; lint accepts each and refuses a raw size.

A pattern with no part here (callouts anchored on a crop, collapsed feature rows) is a gap in basalt-ui: report it with the page that needs it, and pick a pattern that has a part.

## Motion

Motion shows the product working: a reveal, a vote, a red check turning green. The static utilities are `reveal` (below the fold), `stagger`, `count-up` (a figure in view at load) and `marquee`; they hold under reduced motion and show the finished content without CSS support (`basalt-ui docs astro`, Motion). More than that is an island with a still poster. Nothing delays the action.

## Refused

A logo, partner or quote wall without customers. Anything covering the first screen. A text-only or wireframe hero. Three equal icon cards. A small mono line above every heading. Numbered section markers (01, 02, 03). Gradient text, colored side stripes, glowing blobs with no subject. The same product picture in two sections. A heading that names a category ("Features", "Why us"). The rubric caps a page at four of these. A tilted or shadowed product picture is refused as well: the frame stays flat and frontal.

## Reference sources

Open a source only for structure, never to copy words or code, and read its terms again before relying on it.

| Use                                                                         | Source                                                                                                                |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Readable by an agent without an account                                     | Landing Gallery and DesignTaste (both MCP servers), Land-book section pages, Navbar Gallery, CTA Gallery, Bento Grids |
| Structure only, no code                                                     | Tailwind Plus, Aceternity UI, React Bits, Once UI                                                                     |
| MIT: may inform a part rebuilt on the tokens, through a report to basalt-ui | shadcn/ui blocks, Magic UI, Motion Primitives, Launch UI, HyperUI, Cult UI                                            |
| Never automate                                                              | Mobbin and Refero without a paid plan, 21st.dev, Godly, SaaS Landing Page                                             |

Screenshots of other sites stay in the gitignored shot folder: never in a commit, a pull request or a page.
