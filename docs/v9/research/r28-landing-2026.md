# r28: A top landing page for a free, playful tool (2026)

Research run 01a25c19-607a-7468-863b-6e1fb0881c8b, 2026-12-09 (agw research, deep). Question: What makes a top-tier, premium, playful ("gamified") landing page for a free collaborative web tool in 2026? Survey the best current SaaS and developer-tool landing pages (e.g. Linear, Vercel, Raycast, Resend, tldraw, Excalidraw, Cal.com, Arc, Figma/FigJam, PostHog, Clerk) and the planning-poker competitors' landing pages. Report: concrete hero patterns (live interactive product demo above the fold vs screenshot vs video), section order and what each section must achieve, gamification and delight techniques that stay tasteful (micro-interactions, playable demos, scroll-driven motion, sound), trust/social proof for a free open-source tool with no logos, CTA patterns for zero-signup products, copywriting patterns, performance and accessibility constraints (Core Web Vitals, prefers-reduced-motion), and what a static Astro site with React islands can do. Give 3 distinct, concrete landing-page directions suitable for this product, each with section list and the key interaction.

## Bottom line

- **Hero:** Show the product working above the fold, as a small live simulation, not a static screenshot or a video. tldraw and Excalidraw make the app itself the first screen; Raycast, Resend and Cal.com animate their product in the hero. Vendor data says interactive demos convert better, but no independent source I read confirms it.
- **Sections:** Hero (what it is, one action), then proof that it works (three steps), then the reason it exists (the problem it removes), then trust (licence, privacy, source), then depth, then an honest free-tier comparison, then FAQ and a closing CTA.
- **Gamification:** Put the game feel inside the product (card flip, consensus gather, reveal). Keep points and badges off the landing page. Sound only after an explicit user click. Every non-essential motion needs a reduced-motion path.
- **Trust without logos:** Use checkable facts: the AGPL licence and a link to the source, no account, a stated data policy, live counters only when they are real, and a visible free-tier comparison. Competitors use logo walls, ISO badges and vote totals; for an open-source tool the repository is the stronger proof.
- **CTA for zero signup:** A two-door split (Start a table / Join a table) with a “no signup” line next to the buttons, and the product itself running on the page. Pointing Poker and PlanITpoker already do this.
- **Copy:** Short outcome headline, one-sentence promise, plain verbs, no buzzwords.
- **Performance:** The LCP element should be the headline text, not the island. Keep the hero island small and hydrate it on interaction or when visible. Budgets: LCP 2.5 s, INP 200 ms, CLS 0.1 at the 75th percentile.
- **Astro:** Zero JS by default; `client:*` directives control hydration per component. Scroll-driven CSS reached Baseline in 2026, so scroll storytelling can run without JS.
- **Directions:** (A) The table is the hero; (B) Play one round before you read; (C) Quiet open-source tool with a CSS-only scroll walkthrough. Details in section 10.

## 1. What the surveyed pages show

I read the landing pages as fetched text, and for tldraw and Excalidraw as rendered browser text. Their UI was in German in my session, so their copy is quoted in English only where the source is English. Layout and visual weight are inferred from text, not seen.

| Site | Hero | Proof and CTA |
|---|---|---|
| Linear | “The product development system for teams and agents”, with a product UI mock | Feature blocks with product UI and captions such as “Fig 0.1” |
| tldraw | The canvas app itself, titled “free and instant collaborative whiteboarding” | Sign-in as a secondary action |
| Excalidraw | The drawing app itself, with the prompt to pick a tool and start drawing | “Try Excalidraw+ 14-day free trial” as the paid path |
| Raycast | “Your shortcut to everything.” plus an animated AI-agent task demo | “Download for Mac”, with the requirement “macOS Tahoe and Apple Silicon required”; named creators quoted |
| Resend | “Email for developers”, with a live SDK code sample and an event log showing delivered, opened, clicked | Get started, plus a “Setup prompt” for agents; “Test mode” explained |
| Cal.com | “Making time for millions of people every month.” with an animated booking conversation | Sign-up buttons for Google, Microsoft, Claude, ChatGPT; “No credit card required” |
| Vercel | “Agentic Infrastructure”, with a “Drop to deploy” widget | Customer numbers such as “over 100 million monthly website visits” |
| Clerk | “Everything you need for authentication”, with interactive product panels | A copy-prompt CTA: “Add Clerk auth to my app: clerk.com/SKILL.md” |
| PostHog | “Your product's context layer”, with an illustrative demo labelled “All findings are sample data” | “Set up for free”; “97% of users pay us $0” |
| FigJam | Product headline, then “Try for free” | “Invite people … free for 24 hours—no login required” |
| Arc | Now a sunset notice: “Arc is shutting down”, on 22 December 2026 | No current marketing pattern to learn from |

The planning-poker competitors (section 5 and 6 cover their details):

- **planningpokeronline.com** leads with “That Feels Like a Game”, with a feature list that includes throwing emojis and a “funny robot”, plus a logo strip and ISO 27001 and GDPR badges.
- **pointingpoker.com** is plain: two forms (start a session, join a session), “no downloads, no signup”, and live counters.
- **Parabol Sprint Poker** opens on “Online Planning Poker™ for Remote Teams”, with an interactive four-step scenario and a comparison table against spreadsheets and other poker tools.
- **PlanITpoker** says “Start a quick play - no signup is required” and cites “over 90,000 developers”.
- **Kollabe** says “No signup required”, shows live meeting and vote counters, and has looping videos in its feature sections.

## 2. Hero: live product beats screenshot and video

The pattern in the surveyed sites is the product or a simulation of it in the hero. Screenshots and videos appear lower down. Kollabe's looping videos are inside feature sections, not the hero. Resend's hero, for example, puts real code and a live event stream above the fold; Cal.com's hero is a booking conversation that plays.

Evidence on format is thin and partly vendor-sourced:

- Twelve Jurors (paywalled after the first paragraph) reports, citing DoWhatWorks, that hundreds of A/B tests found still imagery beat hero video, and that product-focused visuals beat illustrations in B2B software. The full answer and DoWhatWorks itself were not readable.
- Storylane, a demo vendor, reports sessions with an interactive demo converting at 24.35% against 3.05% without one (110,257 sessions, 150 deals). This is a vendor study, read only as a search snippet, and should be treated as low confidence.
- A Guideflow summary cites the Unbounce 2025 benchmark: median B2B SaaS landing-page conversion 3.8%, top 8–15%. I did not read Unbounce directly.

For a free tool the conversion argument matters less than the fact that the product is the explanation. A poker table that visibly works in the first second says more than a paragraph.

Recommended hero: a headline stating the outcome, one line of support, a small live table (a visitor can tap a card; avatars vote; a consensus animation plays), and two buttons, with the “no signup” line beside them. A still image of the table can serve as the poster frame until the island is ready.

## 3. Section order and what each section must achieve

Across the surveyed pages, the sequence is: hero, then a value statement, then feature blocks, then social proof, then pricing, then FAQ and footer. Linear and Raycast use the product UI as the feature illustration; Planning Poker Online and Parabol use a numbered step sequence; PlanITpoker uses four steps (“Create a room”, “Invite others”, “Add stories”, “Vote on stories”).

What each section must achieve for this product:

1. **Hero:** Say what it is in five words, show it working, offer one action that starts a table with no account.
2. **How a round works:** Three steps (create, share the link, vote and reveal), using the same table as the hero so the visitor learns the interface before using it.
3. **Why consensus:** Explain the reason for hidden votes and the reveal. Parabol's copy makes the point: see who voted but not what they voted, to prevent anchoring.
4. **Trust:** Licence, source link, data policy, language count (six: en, de, es, fr, zh, pt-BR). Only claims that are true for this product.
5. **Depth:** Scales (Fibonacci, t-shirt, custom), a remote and in-room use case, export if it exists. Only features the product actually has.
6. **Honest free tier:** Compare what is free and what is not. Planning Poker Online's free tier limits are explicit: “9 voting rounds per game”, “5 voted issues per game”, “Unlimited games for 6 weeks”. Pointing Poker says it is funded by ads. A free open-source tool can name its own limits, and that is a differentiator.
7. **FAQ and closing CTA:** Answer the objections (cost, data, whether teammates need accounts), then repeat the table CTA.

## 4. Gamification and delight that stays tasteful

The surveyed landing pages use delight in three ways: narrated product demos (Raycast, Cal.com), playful copy and mascots (Planning Poker Online's robot and emoji throwing), and micro-interactions in the product itself (FigJam's stamps and emotes, Linear's live issue feed).

What the evidence supports:

- **Gamification's effect is conditional.** The 2014 review of empirical studies by Hamari, Koivisto and Sarsa finds positive effects, but says “the effects are greatly dependent on the context in which the gamification is being implemented, as well as on the users using it.” It is old and not specific to landing pages, so treat it as a caution, not a rule.
- **Motion is a cost as well as a gift.** NN/g says that “excessive use of motion and animation is an accessibility issue”, that parallax and scroll-jacking “can make users with vestibular disorders dizzy or nauseated”, and that the more often an animation is seen, the more subtle and short it should be.
- **Sound must be user-initiated.** MDN: autoplay with audio is generally blocked unless the audio is muted or the user has interacted with the site. A sound toggle that the visitor turns on is the only safe pattern.

Tasteful techniques for this product (my judgment, built on the constraints above):

- **Game feel in the table:** a flip when a card is chosen, the avatars' gather animation when all have voted, a short reveal with a settle. Keep each under about 300 ms for frequent actions, longer only for the reveal.
- **A playable first round** (direction B), with bot players, so the visitor has one complete round before reading anything.
- **Scroll-linked storytelling** for the how-it-works section, driven by CSS scroll-driven animations. MDN lists them under “Baseline 2026, Newly available” since October 2026, and InfoQ reports that Firefox 159 completes support across major browsers (December 2026). Use `@supports` with a static fallback.
- **Optional sound:** off by default; a toggle in the table header; sounds only after a click. No background audio.
- **Reduced motion:** when `prefers-reduced-motion: reduce` is set, flips become fades or instant state changes, the reveal is static, and scroll-linked sequences show static steps. MDN gives the pattern of replacing motion inside the media query.
- **Avoid:** points, badges, streaks and leaderboards on the landing page; confetti on every vote; parallax; anything that auto-plays.

## 5. Trust and social proof for a free open-source tool with no logos

The planning-poker sites use the following proof, and each has a cost:

- **Vote and usage counters.** Pointing Poker shows “86,828,428 total votes cast” and live “Pointing Sessions: 75” and “Pointing Players: 252”. Kollabe shows 289,536 meetings and 6,379,823 votes. These work when true and are checkable. If the numbers are not real or not yet large, leave them out.
- **Named-user counts.** PlanITpoker: “Join over 90,000 developers”. Parabol: “92% of users agreed…”. Both are self-reported.
- **Certificates.** Planning Poker Online: ISO 27001 and GDPR. Expensive to obtain and not relevant for a no-account tool.
- **Logo walls.** Planning Poker Online's “Trusted by teams at”. Not available for this product.

What fits a free, open-source tool without logos:

- The licence, stated plainly (AGPL), with a link to the repository and the contributor count if they are real.
- A data policy in plain words, and the behaviour the product actually has. Excalidraw's first notice reads that drawings are “saved in browser storage”, and that browser storage can be cleared unexpectedly. That kind of honesty is trust in itself.
- Pointing Poker's line “We collect no personal data” is a competitor's claim, not a standard. Use your own claim only if it is true of your deployment.
- Testimonials from named teams, only with permission.

I found no independent study of GitHub stars or logos as conversion drivers for free tools. This section rests on the competitor pages and on reasoning.

## 6. CTA patterns for zero-signup products

The patterns that work on the surveyed pages, and that fit this product:

- **Two-door split.** Pointing Poker: a session form with “Start a Session” and “Join a session”. PlanITpoker: “Start a quick play - no signup is required” alongside “Sign Up”. Use “Start a table” and “Join a table”.
- **Zero-friction microcopy.** “No signup required” (Kollabe), “no downloads, no signup” (Pointing Poker), “No credit card required” (Cal.com). Put it next to the button, not in the footer.
- **The product as the CTA.** tldraw and Excalidraw open the app as the landing page. FigJam lets guests into a file for 24 hours with no login. For this product the table is the CTA.
- **Agent-readable CTA.** Clerk and Resend offer a copyable prompt or agent install line. Only relevant if the product has an agent story; otherwise skip it.
- **Stated next step.** Cal.com's sign-up buttons name the next step. Name yours: “Start a table, then share the link”.

## 7. Copywriting patterns

From the pages read:

- **Short noun-phrase headline, then a plain sentence.** Resend: “Email for developers”, then “The best way to reach humans instead of spam folders.” Linear: “The product development system for teams and agents”, then “Purpose-built for planning and building products.”
- **Reframe the job.** Raycast: “It's not about saving time. It's about feeling like you're never wasting it.” Planning Poker Online: “That Feels Like a Game.” PlanITpoker: “Make Estimating Agile Projects Accurate & Fun.”
- **Claims with a number when true.** PostHog: “97% of users pay us $0”. Raycast: “Reliable. 99.8% crash-free rate.” Use only numbers you can show.
- **Outcome per feature block.** Linear's blocks: “Intake and integrations”, “Planning and monitoring”, “AI and automations”, “Build, review, and ship”. Each names what the user achieves.
- **Honest limits in plain words.** Parabol and Kollabe set out their free tiers in the same grid as the paid tiers; Planning Poker Online lists its free limits openly.
- **Plain verbs for buttons.** “Start new game” (Planning Poker Online), “Start a Meeting” (Kollabe), “Start pointing in seconds” (Pointing Poker).

Translation matters: the site is in six languages, and German and Portuguese run longer than English. Keep headline lengths short enough to survive translation, and test the layout in the longest language.

No A/B data on copy was read; these patterns are observed, not proven.

## 8. Performance and accessibility constraints

- **Core Web Vitals (web.dev):** LCP within 2.5 s, INP 200 ms or less, CLS 0.1 or less, judged at the 75th percentile on mobile and desktop. INP replaced FID as a stable metric in 2024.
- **LCP element:** The headline text is the cheapest LCP candidate because it needs no fetch. If an image is the LCP, mark it `fetchpriority="high"`; web.dev reports a test on Google Flights where this moved LCP from 2.6 s to 1.9 s.
- **Island cost:** An interactive table above the fold competes with the headline for the main thread. Keep its JS small, and keep it out of the LCP path.
- **Motion:** WCAG 2.3.3 (AAA) says motion triggered by interaction “can be disabled, unless the animation is essential”. Scroll-triggered decorative motion needs an off switch. MDN's `prefers-reduced-motion` covers the OS setting on macOS, Windows, iOS and Android.
- **Audio:** MDN's autoplay guide, as above: no unprompted audio.
- **Focus and keyboard:** The table must work without a pointer: arrow keys to pick a card, Enter to vote, and a live region to announce the reveal. (My recommendation; the sources did not test this.)

## 9. What Astro with React islands can do

From the Astro docs:

- Components render to static HTML and CSS with no client runtime by default. A React component ships JS only when it has a `client:*` directive.
- `client:load` hydrates immediately, for elements visible at once that must be interactive quickly. Use it for the hero table only if its JS fits the budget.
- `client:idle` hydrates after the page has loaded. `client:visible` hydrates when the element enters the viewport; `client:visible={{rootMargin: "200px"}}` can reduce layout shift by hydrating before it is seen.
- `client:media` hydrates on a media query, useful for a mobile-only control. `client:only="react"` skips server rendering.
- Custom client directives can be added through integrations, so the table can hydrate on first pointer or focus, which costs the least.
- Server islands (`server:defer`) render dynamic parts separately, useful for live counters if they are real.

With the 12 kB gzip per-page HTML budget and island JS counted separately, the hero table should be a static poster rendered at build time, then hydrated on first interaction or when visible. That keeps the LCP and the static HTML small, and the table still feels live once the visitor touches it.

## 10. Three directions for Free Planning Poker

### Direction A: The table is the hero (recommended)

Closest to the product's signature and to the tldraw and Excalidraw pattern.

Sections:
1. Hero: outcome headline, one support line, the live table (felt, four to six seats with avatars, a card the visitor can flip), “Start a table” and “Join a table”, “No signup” beside them.
2. How a round works: three steps pinned to scroll (invite, vote, reveal), driven by the same table state through CSS scroll-driven animation with a static fallback.
3. Why consensus: hidden votes, the reveal, the discussion moment.
4. Trust strip: licence, source link, data policy, six languages.
5. Depth: scales, use cases, only features that exist.
6. Honest free tier: a short table of what is free and what is not.
7. FAQ, then closing CTA with the table again.

Key interaction: tap a card, the avatars vote, the table gathers the votes and reveals. The reveal settles with a short motion and is static under reduced motion.

Risk: the table's JS must fit the budget; hydrate it on first interaction if it does not.

### Direction B: Play one round before you read

A playable first round, closer to a game than a product page.

Sections:
1. Hero: headline and a single prompt: “Play one round”.
2. The playable round: three bot players, a short ticket description, a Fibonacci ladder. The visitor picks a card; the bots reveal; a consensus line reads, for example, “Two of three agree.”
3. Sound toggle appears after the first round, off by default.
4. How it works, in short.
5. Trust and openness.
6. Honest free tier.
7. CTA: “Start a real table. Still no signup.”

Key interaction: one complete round against bots, with a reveal that carries the consensus outcome into the CTA.

Risk: reads as a gimmick if the copy is loud; the round must be fast and skippable. JS is only loaded on the first click, which fits the budget.

### Direction C: Quiet open-source tool, scroll-driven walkthrough

For a voice that is utility-first and trusts the reader.

Sections:
1. Hero: headline, a still image of the table (lit, no animation), two buttons, the licence in the hero's sub-line.
2. How it works: a single round as a scroll-linked film, CSS-only, with static steps under reduced motion.
3. Open source: licence, repository, what the product stores and does not store.
4. No account, six languages, works on phone and desktop.
5. Honest comparison with the competitors' free tiers.
6. FAQ and closing CTA.

Key interaction: scroll drives the round through the same states as the hero, with no JavaScript. The table is the only island, hydrated only on interaction.

Risk: less immediate than A; relies on the visitor scrolling.

**My recommendation:** Direction A for the hero, with the scroll-linked how-it-works from C, and B's one-round demo as a later experiment once A is measured. This is my judgment, not a finding of the sources.

## 11. What stays uncertain

- Whether an interactive or animated hero converts better for a free tool: only vendor numbers and a paywalled teaser were available.
- Whether sound or playable games raise or lower conversion, or trust: no source was read on this; the constraints are from MDN and WCAG.
- Whether gamification features help a landing page: the one review found is from 2014 and is not specific to landing pages.
- Whether GitHub stars or logos drive trust for free tools: no independent source read.
- Competitor pages were read as text, not seen. Visual claims (for example, that no competitor uses a felt-table metaphor) are limited to what the text shows.
- scrumpoker-online.org returned only a redirect; Agile Poker for Jira was not read.


## Sources

- https://linear.app
- https://www.tldraw.com/
- https://excalidraw.com/
- https://planningpokeronline.com
- https://pointingpoker.com
- https://web.dev/articles/vitals
- https://www.raycast.com/
- https://resend.com
- https://cal.com
- https://vercel.com
- https://clerk.com
- https://www.scrumpoker-online.org/
- https://www.parabol.co/agile/sprint-poker/
- https://docs.astro.build/en/reference/directives-reference/
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion
- https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html
- https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations
- https://planitpoker.com
- https://kollabe.com
- https://posthog.com
- https://arc.net
- https://www.figma.com/figjam/
- https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay
- https://www.guideflow.com/blog/interactive-demo-benchmarks
- https://www.twelvejurors.com/answers/homepage-hero-show-product-screenshot-video-or-interactive-demo
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline
- https://www.infoq.com/news/2026/12/firefox-159-scroll-animations/
- https://www.storylane.io/blog/interactive-demo-software
- https://www.trustedlibrary.com/digests/CYdsh1FhpI4/
- https://docs.astro.build/en/concepts/islands/
- https://web.dev/articles/fetch-priority
- https://research.aalto.fi/en/publications/does-gamification-work-a-literature-review-of-empirical-studies-o/
- https://www.nngroup.com/articles/animation-duration/
- https://tldraw.com
- https://raycast.com
- https://scrumpoker-online.org
- https://www.parabol.co/sprint-poker
- https://twelvejurors.com/answers/homepage-hero-show-product-screenshot-video-or-interactive-demo
