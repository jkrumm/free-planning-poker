# Table Astra — visual rounds

Direction: a softly lit poker table, with every face in the spread.

The seven columns below are the brief's seven points. **Hold** means the visible evidence meets the point; **fix** names a defect. A still cannot prove motion: motion verdicts also use the implementation, recordings and reduced-motion/frame-time checks. “Not exercised” means the shot has no such state, not a claim that it proves one.

## Round 1

`make arena-score ENTRY=table-astra` exited 0. All eight floor rules passed. Own code: 8,913 gzip bytes. Throttled median: 16.7 ms for all three recordings; worst 30-seat laptop frame: 66.7 ms. Axe reports repeated corner text in card button names; fix it rather than accepting the green floor.

All seven named screenshots were read at full resolution after this run.

| Shot | 1. Poker table | 2. Playing cards | 3. Thirty seats | 4. Phone | 5. Who played what | 6. Meaningful motion | 7. Finish |
|-|-|-|-|-|-|-|-|
| `laptop-light/9-split-reveal.png` | Hold: oval, rail and quiet spotlight | Hold: three values, light faces | Not exercised; nine seats on rail | Not exercised | Hold: four ordered groups, pictures/names, both extremes marked | Turn and group end states hold; recording still to inspect | **Fix:** Luis's name meets his card; long left-side name touches its card |
| `laptop-dark/9-voting.png` | Hold: table fills the width | Hold: identical diamond backs | Not exercised | Not exercised | Not exercised before reveal | Deal exists; hand-to-seat origin needs refinement | **Fix:** upper/left labels collide with card spots; controls are too short |
| `phone-light/9-split-reveal.png` | **Fix:** oval too close to circular | Hold: recognisable miniature faces | Not exercised | **Fix:** lower result row lies behind footer | **Fix:** 8 and 13 groups require scrolling at nine seats | End state holds; result entrance needs a sheet treatment | **Fix:** name/card collisions and clipped result row |
| `phone-dark/9-voting.png` | **Fix:** make the oval more clearly portrait | Hold: illustrated backs | Not exercised | **Fix:** hand is an uneven seven-plus-two; use a centred five-plus-four | Not exercised | Deal end state holds; real hand origin remains to prove | **Fix:** short reveal button and inconsistent touch targets |
| `laptop-light/30-split-reveal.png` | Hold: a larger oval, not a grid | Hold: compact cornered cards | Hold: all thirty on rail, names truncated | Not exercised | **Fix:** 21 and abstain groups fall below pane | Wave and groups finish; 16.7 ms median | **Fix:** compact rows need less height; upper names meet cards |
| `phone-light/30-split-reveal.png` | **Fix:** needs a taller-looking silhouette | Hold: values, but very tight | Rail retained; **fix:** neighbours' cards touch | **Fix:** improve compact spacing | **Fix:** result scroll has no deliberate boundary | Reduced-motion pass; 16.7 ms median | **Fix:** dense card overlap and partially cut result cards |
| `wall-light/16-unanimous-reveal.png` | Hold: broad oval with calm light | Hold: visible central stack | Not thirty; sixteen remain on rail | Not exercised | Hold: every voter pictured/named in one group | Gather end state holds; celebration needs recording inspection | **Fix:** central stack too small for this scale; unvoted placeholders remain after reveal |

Weakest point: geometry and containment (7), first on the nine-seat laptop. Move names outside the card orbit and give the avatars solid medallions. Then finish the nine-seat phone: narrower oval, complete result, centred portrait hand, actual 44 px controls. The next priority is the thirty-seat result and dense card orbit.

## Round 2

`make arena-score ENTRY=table-astra` exited 0. Eight floor rules pass; **zero axe violations** in all thirteen audited states. Own code: 9,011 gzip bytes. All medians 16.7 ms; worst 30-seat laptop/phone frames 33.3/49.9 ms. All seven named screenshots were read again.

| Shot | 1. Poker table | 2. Playing cards | 3. Thirty seats | 4. Phone | 5. Who played what | 6. Meaningful motion | 7. Finish |
|-|-|-|-|-|-|-|-|
| `laptop-light/9-split-reveal.png` | Hold: finished light and rail | Hold: cornered portrait faces | Not exercised | Not exercised | Hold: four complete, ordered, named groups | End state holds; wave still to inspect frame by frame | Hold: laptop labels now clear of cards |
| `laptop-dark/9-voting.png` | Hold: fills available area | Hold: geometric backs and a real hand | Not exercised | Not exercised | Not exercised | Deal end state holds | **Fix:** the host's pointer hit token is 24 px, so the fallback did not enlarge controls |
| `phone-light/9-split-reveal.png` | Hold: clearly portrait now | Hold: readable faces | Not exercised | Hold: all four result groups fit, self below | Hold: all seven voters named/pictured | End state holds | **Fix:** top names graze the scroll boundary; centre range is crowded |
| `phone-dark/9-voting.png` | Hold: portrait table | Hold: five-plus-four portrait hand | Not exercised | Hold: hand and self within reach | Not exercised | Deal end state holds | **Fix:** progress line runs behind cards; constrain centre width and wrap it |
| `laptop-light/30-split-reveal.png` | Hold: expanded oval | Hold: smaller portrait cards | Hold: thirty spaced medallions and names | Not exercised | **Fix:** last two groups still below fold | End state holds, 16.7 ms median | **Fix:** compact result row heights |
| `phone-light/30-split-reveal.png` | Hold: portrait oval retained | **Fix:** compact faces overlap at sides | Rail retained, never a grid | **Fix:** dense orbit needs tangential packing | **Fix:** result pane still ends mid-group | Reduced-motion pass and 16.7 ms median | **Fix:** compact cards and deliberate result viewport |
| `wall-light/16-unanimous-reveal.png` | Hold: broad, quiet oval | Hold: stack, no blank waiting cards | Sixteen on rail, no grid | Not exercised | Hold: all twelve voters in one group | Gather end state holds | **Fix:** increase wall stack/avatars to match the table |

Next: constrain the phone centre and its top labels, then solve the thirty-seat card orbit and complete desktop spread. `make check-fast` also exposed CSS app-profile restrictions on this tokens-only entry; retain the game design while moving ordinary spacing/type to tokens and report the game-token restriction upstream.

## Round 3

`make arena-score ENTRY=table-astra` exited 0. All floor rules and `make check-fast` pass; zero axe findings. Own code 9,261 gzip bytes. Every median 16.7 ms; worst 30-seat laptop/phone frames 50/33.4 ms. All seven named shots read. Upstream issue 5039 records the consumer game-token mix restriction; this entry uses layered token gradients instead, with no waiver or package patch.

| Shot | 1. Poker table | 2. Playing cards | 3. Thirty seats | 4. Phone | 5. Who played what | 6. Meaningful motion | 7. Finish |
|-|-|-|-|-|-|-|-|
| `laptop-light/9-split-reveal.png` | Shape holds; **fix:** restore stronger padded-rail depth after token migration | Hold: three-index faces; **fix:** raster softness | Not exercised | Not exercised | Hold: complete ordered groups, named voters, marked extremes | End state holds; recording inspection next | **Fix:** light face shadows too faint |
| `laptop-dark/9-voting.png` | Hold: broad oval | Hold: identical ornate backs | Not exercised | Not exercised | Not exercised | Deal end state holds; precise origin still to verify | Hold: labels and 44 px controls clear |
| `phone-light/9-split-reveal.png` | Hold: portrait rail | Hold: readable faces | Not exercised | Hold: self and whole result fit | **Fix:** longest result name escapes its flex item | End state holds | **Fix:** long-name min-width; soften neither type nor depth |
| `phone-dark/9-voting.png` | Hold: tall oval | Hold: portrait five-plus-four hand | Not exercised | Hold: centre wraps, thumb controls fit | Not exercised | End state holds | Hold: no centre/card collision; remove empty card outlines for a quieter felt |
| `laptop-light/30-split-reveal.png` | Hold: larger oval | Hold: compact faces | Hold: thirty on rail, full names accessible | Not exercised | Hold: all seven groups and 24 voters visible, lowest/highest marked | 16.7 ms median, reduced-motion stable | Hold geometrically; **fix:** sharpen faces and restore shadow depth |
| `phone-light/30-split-reveal.png` | **Fix:** wider dense table has lost the tall silhouette | Hold: radially aligned compact cards | Hold: thirty distinct pictures and cards, no collisions | Hold: self at bottom; focused result scroll below | Hold structurally: seven ordered groups in bounded scroll; **fix:** make the scroll affordance explicit | 16.7 ms median, reduced-motion stable | Hold: no partial group behind footer; improve portrait proportions |
| `wall-light/16-unanimous-reveal.png` | Hold: large, calm oval | Hold: larger central stack | Sixteen on rail | Not exercised | Hold: twelve names/pictures in one group | Gather end state holds | **Fix:** stronger card-stack and rail depth |

Weakest point is finish (7): the phone's long result name and the too-flat light theme. Fix these, sharpen values, then inspect the turn/deal/gather against the recordings and broaden to the other scenarios.

## Round 4

`make arena-score ENTRY=table-astra` exited 0; `make check-fast` passed before the run. Eight floor rules pass, zero axe findings. Own code: 9,742 gzip bytes. All medians 16.7 ms; worst 30-seat laptop/phone frames 50/33.3 ms. All seven named screenshots read again.

The previous recording's 200 ms contact frames showed the back-to-face wave and groups assembling, but also a sudden table resize. This round adds a token-spring relocation of the rail and seats, a hand origin derived from the selected card's actual row, and individual voter arrivals. The reveal sequence is bounded by the 250 ms wave + 400 ms flip, 500 ms gather, and celebration ending at 1,450 ms.

| Shot | 1. Poker table | 2. Playing cards | 3. Thirty seats | 4. Phone | 5. Who played what | 6. Meaningful motion | 7. Finish |
|-|-|-|-|-|-|-|-|
| `laptop-light/9-split-reveal.png` | Hold: calm spotlight, bevel and padded oval | Hold: crisp values and opposite corners | Not exercised | Not exercised | Hold: four complete groups and full voter names | End state holds; spring relocation added | Hold: no collisions, sharper faces, lifted cards |
| `laptop-dark/9-voting.png` | Hold: large oval with readable rail highlight | Hold: matching geometric backs, light hand | Not exercised | Not exercised | Not exercised | Vote travels from selected card; final back at self | Hold: names and controls separate |
| `phone-light/9-split-reveal.png` | Hold: portrait table | Hold: miniature portrait cards | Not exercised | Hold: self below, all four groups visible | Hold: long name wraps; all seven people readable | Result rises and member arrivals follow turn order | Hold: wrapped name no longer escapes; footer stays clear |
| `phone-dark/9-voting.png` | Hold: portrait rail | Hold: backs plus centred five-plus-four hand | Not exercised | Hold: thumb-reachable 44 px controls and hand | Not exercised | Own origin is now the selected hand card | Hold: no blank placeholders or collisions |
| `laptop-light/30-split-reveal.png` | Hold: expanded table | Hold: compact three-index faces | Hold: all thirty remain at rail | Not exercised | Hold: all seven groups, all 24 voters, marked numeric extremes | Spring resize and wave; 16.7 ms median | Hold: labels, cards and groups clear |
| `phone-light/30-split-reveal.png` | Hold: narrower portrait oval | Hold: radial miniatures with upright main values | Hold: thirty distinct seat/card pairs | Hold: compact seats, names in scrollable result | Hold with scrolling: seven full groups below, no footer overlap; **verify:** touch/keyboard scroll to last group | 16.7 ms median; reduced motion immediate | Hold visually; **verify:** explicit scrollbar and last-row reachability |
| `wall-light/16-unanimous-reveal.png` | Hold: lit rail and calm felt | Hold: three-card centre stack | Sixteen on rail, stepped sizes | Not exercised | Hold: one group with all twelve voters | Gather and one celebration; **verify:** actual animation frames | Hold: larger stack, full names, clear controls |

Remaining work: exercise the dense-phone result scroll and consensus motion, inspect the other scenarios and the second language, and fix anything those reveal before the final run. No visual defect is being excused by the green floor.

## Round 5

The independent still-image review rejected the flat rail and the dense-phone result's hidden continuation. The browser exercise reached every result by wheel, touch and keyboard, found no overflow across all thirty phone states and the sampled desktop/German states, but caught RTL centring and a celebration starting 100 ms before the gather ended. This round fixes all four: a localized rail bevel and inset seam, every dense-phone value/count visible with direct group navigation, mirrored geometry, and celebration at 1,150–1,550 ms. The phone opens on the largest group, so its eight people are immediately visible.

`make arena-score ENTRY=table-astra` **exited 2**: eight floor rules pass, but compare mode exposes different `useId()` attributes between the two otherwise identical entries. Axe also finds a repeated decorative value in the new overview buttons. These are real regressions to fix. Own code: 10,597 gzip bytes; all medians 16.7 ms. `make check-fast` passed. All seven named shots read after this run.

| Shot | 1. Poker table | 2. Playing cards | 3. Thirty seats | 4. Phone | 5. Who played what | 6. Meaningful motion | 7. Finish |
|-|-|-|-|-|-|-|-|
| `laptop-light/9-split-reveal.png` | Hold: visibly rounded padding and inner shadow | Hold: crisp three-index faces | Not exercised | Not exercised | Hold: four complete groups | Turn/group end state holds; relocation springs | Hold visually; compare IDs must be removed |
| `laptop-dark/9-voting.png` | Hold: lit padded rail | Hold: designed backs and light hand | Not exercised | Not exercised | Not exercised | Own face now turns down during travel | Hold: all labels and controls clear |
| `phone-light/9-split-reveal.png` | Hold: tall, padded oval | Hold: readable miniatures | Not exercised | Hold: complete result and bottom self | Hold: all seven people named | Wave/result end state holds | Hold: no clipping or escaped names |
| `phone-dark/9-voting.png` | Hold: quiet felt and pronounced rail | Hold: backs and five-plus-four hand | Not exercised | Hold: hand and controls within reach | Not exercised | Hand-to-seat travel remains geometrically derived | Hold: centre and seats distinct |
| `laptop-light/30-split-reveal.png` | Hold: expanded padded oval | Hold: stepped compact faces | Hold: thirty at rail | Not exercised | Hold: seven complete groups, all 24 voters | 16.7 ms median and immediate reduced state | **Fix:** compare DOM differs only by generated IDs |
| `phone-light/30-split-reveal.png` | Hold: portrait rail | Hold: radial cards plus portrait overview | Hold: thirty distinct compact pairs | Hold: all values visible; group navigation below | Hold visually: all counts and extremes visible; largest group's eight names shown | Group end state stable; 16.7 ms median | **Fix:** overview button's decorative value repeats its accessible tally |
| `wall-light/16-unanimous-reveal.png` | Hold: rounded padding now separates from felt | Hold: stack has inter-card edges | Sixteen on rail | Not exercised | Hold: twelve named voters beside table | Celebration moved after gather; ends at 1,550 ms | Hold: stack and table read as physical objects |

Weakest point: the two new semantic/determinism regressions. Remove unnecessary generated IDs (navigation already uses a local ref) and render the repeated overview value as decoration, as the corner indices already are. Then rerun the full scorecard rather than retrying the failed compare unchanged.

## Round 6

`make arena-score ENTRY=table-astra` **exited 0**: 16 tests passed, eight floor rules passed, deterministic output and all three compare frames identical. **Zero axe violations.** `make check-fast` passed: 979 tests, zero failures. Own code 10,629 gzip bytes; added bundle 11,948 bytes. Every throttled median is 16.7 ms; worst frames are 33.4 ms (9/laptop), 50.1 ms (30/laptop), 50.1 ms (30/phone). All seven named screenshots were read after the run.

| Shot | 1. Poker table | 2. Playing cards | 3. Thirty seats | 4. Phone | 5. Who played what | 6. Meaningful motion | 7. Finish |
|-|-|-|-|-|-|-|-|
| `laptop-light/9-split-reveal.png` | **Hold:** padded oval, local highlight, quiet felt | **Hold:** light faces with three indices | Not exercised; nine rail seats hold | Not exercised | **Hold:** four ascending groups, all pictures/names, low/high arrows | **Hold:** 3D wave and assembling groups; reduced-motion pass | **Hold:** crisp type, distinct card shadows, no collisions |
| `laptop-dark/9-voting.png` | **Hold:** full-width table with raised rail | **Hold:** matching diamond backs and light portrait hand | Not exercised | Not exercised | Not exercised before reveal | **Hold:** own face travels and turns down; other backs land at seats | **Hold:** seats, names, hand and controls have clear space |
| `phone-light/9-split-reveal.png` | **Hold:** portrait oval with padded edge | **Hold:** readable faces and both corner indices | Not exercised | **Hold:** self below, entire nine-seat result fits | **Hold:** all seven voter names/pictures; long name wraps | **Hold:** groups rise below the table; immediate reduced state | **Hold:** no clipped names, groups or footer |
| `phone-dark/9-voting.png` | **Hold:** tall oval and calm light | **Hold:** designed backs, centred five-plus-four hand | Not exercised | **Hold:** self, hand and 44 px controls at bottom | Not exercised before reveal | **Hold:** selected-card origin, face-to-back flight | **Hold:** centre fits between cards; no blank placeholders |
| `laptop-light/30-split-reveal.png` | **Hold:** table grows, no grid fallback | **Hold:** portrait cards shrink one step | **Hold:** thirty rail seats; full accessible names | Not exercised | **Hold:** all seven groups and 24 voters visible | **Hold:** 16.7 ms median, bounded spring/wave, identical compare DOM | **Hold:** distinct seats/cards/names and complete result |
| `phone-light/30-split-reveal.png` | **Hold:** portrait oval retained | **Hold:** radial miniatures, upright central values | **Hold:** thirty distinct picture/card pairs | **Hold:** compact rail; names move into the result | **Hold:** all seven values/counts and numeric extremes visible; eight names in largest group; every other group one tap or scroll away | **Hold:** 16.7 ms median; reduced motion stable | **Hold:** overview communicates the full spread, names stay above footer, axe clean |
| `wall-light/16-unanimous-reveal.png` | **Hold:** broad padded rail with inset seam | **Hold:** centre stack has visible card edges and shadows | Sixteen stepped rail seats hold; thirty covered by laptop | Not exercised | **Hold:** all twelve voters named/pictured beside table | **Hold:** wave → gather → one celebration; token schedule ends at 1,550 ms | **Hold:** scaled stack, clear labels and controls, no overlap |

The weakest remaining area, dense-phone result access, now has both a complete visible distribution and direct navigation to each group's people. No further visual concession is needed; final browser recheck targets only the new navigation, RTL correction, and post-gather timing.

Final recheck: all seven overview buttons reach the right people, the own-card face/back flight holds, gathering ends before the celebration begins, and reduced motion is immediate. The independent visual review accepts the padded rail and complete phone overview. One integration defect remains: the CSS build lowers `:dir(rtl)` to language selectors, so an explicit RTL direction with English does not mirror. Add an attribute-selector fallback. The additional phone16 consensus shot also shows that a one-value overview spends space without adding information; omit it so the unanimous group's names have the whole result pane.

## Round 7 — submission

`make arena-score ENTRY=table-astra` exits **0**: 16 tests, eight floor rules, deterministic output, identical compare frames, zero axe findings. `make check-fast` passes in **37.36 s**, including 979 tests with zero failures (60 s budget). Own code **10,662 bytes gzip**, added bundle **11,979 bytes**. Throttled medians: **16.7 ms** throughout. Worst frames: 50 ms at 9/laptop, 50 ms at 30/laptop, 66.7 ms at 30/phone. All seven required screenshots were read again.

| Shot | 1. Poker table | 2. Playing cards | 3. Thirty seats | 4. Phone | 5. Who played what | 6. Meaningful motion | 7. Finish |
|-|-|-|-|-|-|-|-|
| `laptop-light/9-split-reveal.png` | Hold: rounded padded rail and soft felt light | Hold: three-index portrait faces | Nine rail seats; large-room evidence below | Desktop case | Hold: complete named spread and marked extremes | Hold: turn wave and assembling groups | Hold: no clipping or overlap |
| `laptop-dark/9-voting.png` | Hold: table fills its box | Hold: identical designed backs | Nine rail seats | Desktop case | Voting correctly hides values | Hold: hand-to-seat face-down deal | Hold: clear dark-theme labels and shadows |
| `phone-light/9-split-reveal.png` | Hold: tall oval | Hold: small readable faces | Nine rail seats | Hold: self below and whole result fits | Hold: every voter pictured and named | Hold: groups arrive beneath table | Hold: long name wraps; footer clear |
| `phone-dark/9-voting.png` | Hold: padded portrait table | Hold: patterned backs and portrait hand | Nine rail seats | Hold: self and hand within thumb reach | Voting correctly hides values | Hold: own card turns down as it travels | Hold: centre and controls fit |
| `laptop-light/30-split-reveal.png` | Hold: expanded oval | Hold: stepped compact cards | Hold: all thirty on rail, accessible full names | Desktop case | Hold: all seven groups and 24 voters visible | Hold: 16.7 ms median, reduced-motion and compare pass | Hold: complete spread, no overlaps |
| `phone-light/30-split-reveal.png` | Hold: portrait oval | Hold: radial faces with upright central values | Hold: thirty distinct picture/card pairs | Hold: compact rail, names below | Hold: complete overview; largest group shown; others directly reachable | Hold: 16.7 ms median, immediate reduced state | Hold: named group stays inside its result pane |
| `wall-light/16-unanimous-reveal.png` | Hold: padded rail, calm felt | Hold: shaded central card stack | Sixteen on rail; thirty proved above | Wall case | Hold: one group with all twelve voters | Hold: gather then one celebration, complete at 1,550 ms | Hold: correctly scaled stack and readable names |

The weakest area from the earlier rounds—the large-room phone result—now exposes the whole distribution before any scrolling, preserves every named group, and has verified pointer/keyboard navigation. Unanimous phone results omit the redundant overview and use the recovered space for people. No open visual defect remains in the required shots.

Final targeted browser proof: English with explicit RTL now centres the phone oval at x=180 and the laptop table at x=837.5 inside its mirrored table pane. Phone16 and phone30 consensus expose all 12/24 voter names without footer overlap. All seven overview controls, hand flight, post-gather celebration and reduced motion passed the preceding targeted check. Zero console errors; all verification browser contexts closed.
