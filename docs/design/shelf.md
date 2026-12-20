# Design shelf: free-planning-poker

A shelf is the set of finds (screenshots, pages, references) a builder of this product's screens looks at before he draws one. One row per find: his words, verbatim; German stays German; no agent rewrites a row.
A find is shot with `./node_modules/.bin/basalt-ui shot / --base <address> --out .claude/e2e-shots/<id> --states rest --landing /` (`--out` must resolve inside the project, the directory it runs in, and takes a fresh directory). Then move it out: `mv .claude/e2e-shots/<id> ~/.local/state/design-shelf/free-planning-poker/<id>`, so the shots sit outside every worktree. `--states rest` is enough for a find: the full state matrix takes minutes a site, `rest` about 30 s.

|id|date|address|his words|surface|shots|
|-|-|-|-|-|-|
|P-01|2026-12-15|not recorded|fpp light|sells|verdict-shots/04-mlirusn0izlnno35.png|
|P-02|2026-12-15|not recorded|fpp dark|sells|verdict-shots/05-4rlkiq4y9hf4ijab.png|
|P-03|2026-12-15|/lab/hand|FPP /lab/hand before (left) and after (right)|sells|verdict-shots/12-5wir0fyhb14ocx7v.png|
|P-04|2026-12-15|/lab/hand|FPP /lab/hand, round 2 and round 3|sells|verdict-shots/15-26l1e2wiz17v7m78.png|
|P-05|2026-12-15|/docs, /lab/docs|FPP /docs today and /lab/docs|sells|verdict-shots/20-x2hyk0q108kp09bq.png|
|P-06|2026-12-20|https://linear.app/|"the linear landing page is great. Yeah, I think that could be a great example for us."|sells|sheet/F-45|
|P-07|2026-12-20|https://kizupi.com/|"not bad actually as well. Very gamified, yeah."|sells|sheet/O-kizupi|
|P-08|2026-12-20|https://excalidraw.com/|"a bit hard to get good search engine optimization on this"|sells|sheet/O-excalidraw|

Finds that serve both sites sit on the basalt-ui shelf (`docs/design/shelf.md` in that repo), and a find for this product's first screen is copied here as a new row when it arrives.
