# French (fr, ca, be): search words and page check

## 1. Verdict
Mixed. The tool and method are searched in English ("planning poker", "poker planning", "scrum poker", "story points", "backlog refinement", "sprint planning"), often with French modifiers ("en ligne", "gratuit", "définition", "c'est quoi", "à imprimer").
Lead with the English term, French around it. Address: "vous".

## 2. Terms
AC = Google autocomplete (fr, ca, be returned the same lists: no regional signal). OQLF = Quebec terminology bank. "New" = absent from docs/v9/glossary-i18n.md; nothing contradicts it.

|English|say this|never this|evidence|
|-|-|-|-|
|planning poker (tool, game)|"planning poker", "poker planning" as synonym|"poker de planification" alone|AC "poker planning en ligne gratuit"; OQLF prefers "planification poker" (add once, for ca)|
|scrum poker (new)|"scrum poker"|"poker Scrum"|AC "scrum poker online"|
|story points|"story points"|"points d’histoire" as main term|AC; Atlassian fr. OQLF "point de récit"|
|estimate / estimation|"estimer", "estimation"|"chiffrage" as main term|AC "estimation agile", "estimation scrum"; "chiffrage agile" is thin|
|card|"carte"|"fiche"|AC "cartes planning poker à imprimer"; OQLF|
|deck|"jeu de cartes"|"paquet", "deck"|OQLF, OpenClassrooms|
|round|"tour"|"manche", "donne"|OQLF "tour de vote"|
|reveal|"révéler", "révélation"|"dévoilement"|OpenClassrooms, scrum.vote/fr|
|re-vote|"revoter"; noun "nouveau vote" reads better than "un revote"|"revotation"|theplanningpoker fr "revotez"|
|consensus|"consensus"|"unanimité" for near-agreement|OQLF, OpenClassrooms|
|spread|"écart"|"dispersion", "étalement"|OpenClassrooms "écarts"|
|backlog refinement (new)|"backlog refinement (affinage du backlog)"|"peaufinage"|AC "backlog refinement c est quoi"; Atlassian fr mixes "affinement" and "peaufinage"|
|sprint planning (new)|"sprint planning", then "planification de sprint"|French alone in titles|AC: rich for English, none for French|
|T-shirt sizes (new)|"tailles de T-shirt", "t-shirt sizing"|"tailles de maillot"|AC "t shirt sizing agile", "estimation taille t shirt"|
|velocity (new)|"vélocité"|"vitesse"|AC "vélocité scrum définition"|
|room|"salle"|"room", "chambre"|Kollabe fr; theplanningpoker uses "room"|
|facilitator (new)|"facilitateur" or "la personne qui anime"|"modérateur"|theplanningpoker fr; Wikipédia fr|
|spectator|"spectateur"|"regardeur"|theplanningpoker says "observateurs"; keep glossary|

## 3. Page map
The appended " | Free Planning Poker" is what gets cut. "keep" = the current frontmatter description (≤155).

|address|main search phrase|title|H1|description|
|-|-|-|-|-|
|/fr|planning poker en ligne gratuit|Planning poker en ligne gratuit, sans inscription|Planning poker en ligne : estimez vos story points|Poker planning (scrum poker) gratuit : partagez un lien, votez à cartes cachées, sans inscription. Tours illimités, open source.|
|/fr/guide|poker planning scrum|Poker planning Scrum : le guide complet|Poker planning : déroulé d’un tour et animation|Étapes d’un tour de poker planning, cartes, story points, sens d’un grand écart, travail à distance et erreurs fréquentes.|
|/fr/guides/decks|cartes planning poker|Cartes planning poker : quel jeu choisir ?|Quelles cartes de planning poker choisir ?|keep|
|/fr/guides/large-rooms|planning poker grande équipe|Planning poker en grande équipe (10 à 30)|Planning poker en grande équipe : comment faire ?|Diviser le groupe, désigner qui révèle, écouter les votes extrêmes : mener une séance jusqu’à 30 joueurs.|
|/fr/guides/remote-estimation|estimation agile à distance|Estimation agile à distance : la méthode|Comment mener une estimation agile à distance ?|Préparer les éléments, voter en secret, révéler ensemble, écouter les extrêmes : le poker planning à distance pas à pas.|
|/fr/guides/story-points-vs-hours|story point en jour homme|Story points en jours-homme : faut-il convertir ?|Story points ou jours-homme : que choisir ?|Pourquoi un taux fixe entre story points, heures ou jours-homme casse l’estimation, et comment tirer une date de la vélocité.|
|/fr/guides/when-a-spread-means-split|découper une user story|Quand découper une user story ?|Grand écart au planning poker : revoter ou découper ?|Trois signes qu’une user story doit être découpée plutôt que revotée, et ce que montre la salle à la révélation.|
|/fr/glossary/planning-poker|planning poker définition|Planning poker : définition|Qu’est-ce que le planning poker ?|Définition du planning poker (poker planning) : cartes choisies en secret, révélées ensemble, discussion sur l’écart.|
|/fr/glossary/story-points|story points définition|Story points : définition et exemple|Story points : c’est quoi ?|keep|
|/fr/glossary/fibonacci-sequence|suite de Fibonacci agile|Suite de Fibonacci en agile : pourquoi ?|La suite de Fibonacci dans l’estimation agile|keep|
|/fr/glossary/t-shirt-sizing|estimation taille t-shirt|Estimation en taille T-shirt (t-shirt sizing)|Le t-shirt sizing : estimer en tailles de T-shirt|keep|
|/fr/glossary/velocity|vélocité scrum|Vélocité Scrum : définition et calcul|Vélocité : définition et calcul|keep|
|/fr/glossary/backlog-refinement|backlog refinement|Backlog refinement : c’est quoi ?|Backlog refinement (affinage du backlog)|Définition de l’affinage du backlog : découper et préciser les éléments jusqu’à ce qu’ils soient prêts pour un sprint.|
|/fr/glossary/sprint-planning|sprint planning|Sprint planning : définition|Sprint planning (planification de sprint)|keep|
|/fr/glossary/anchoring|effet d’ancrage|Effet d’ancrage : définition et exemple|L’effet d’ancrage dans les estimations|keep|
|/fr/glossary/consensus|consensus planning poker|Consensus au planning poker|= title|keep|
|/fr/glossary/re-vote|revoter au planning poker|Revoter au planning poker : quand et comment|Le revote au planning poker|keep|
|/fr/glossary/spread|écart entre les estimations|Écart entre les estimations : que dit-il ?|L’écart au planning poker|keep|
|/fr/glossary/relative-estimation|estimation relative|Estimation relative : définition|L’estimation relative en agile|keep|
|/fr/blog/how-long-should-a-planning-poker-round-take|durée d’un planning poker|Durée d’un planning poker : combien de temps ?|Combien de temps doit durer un tour de planning poker ?|keep|
|/fr/blog/team-never-agrees-on-an-estimate|désaccord sur une estimation|Désaccord sur une estimation : que faire ?|Que faire quand l’équipe n’est jamais d’accord ?|keep|
|/fr/docs|documentation Free Planning Poker|Documentation Free Planning Poker|Documentation|Ouvrir une salle, jouer un tour, gérer la salle et quoi faire en cas de problème.|

vs pattern (7 pages): phrase "alternative à {outil}"; title "Alternative à {outil} : comparatif"; H1 "{outil} ou Free Planning Poker ?"; description "Free Planning Poker et {outil} : joueurs, tours, compte et cookies, avec des faits datés et liés à leur source." For scrumpokerplay use "scrumpokerplay.com" as {outil}. (Tool names not checked in AC.)
Phrases for large-rooms, spread, split, re-vote and the blog posts are unattested descriptive choices.

## 4. Text that fails a native ear
Paths under apps/site/src/; L = strings.landing.fr.ts, P = content/pillar/fr/guide.md, guides/ and glossary/ = content/…/fr/.

|file:line|now|better|why|
|-|-|-|-|
|L:111|Partagez un lien et planifiez.|Partagez un lien et estimez.|"planifiez" without object; the act is estimating (also 106, 392)|
|L:116|Plébiscité par les équipes agiles du monde entier|Utilisé par des équipes agiles|marketing superlative|
|L:147|Riche en fonctionnalités|Tout pour estimer en équipe|brochure calque of "feature-rich"|
|L:181|Suivez sans carte.|Suivez la séance sans voter.|"suivre" needs an object|
|L:206|Intégrez votre outil de planification|Travaillez avec votre outil de suivi|promises an integration the same block calls "Prévu"; "outil de suivi" elsewhere|
|L:207|Recopiez les estimations.|Puis reportez les estimations dans votre outil.|"recopiez" where?|
|L:284|Me contacter|Contactez-moi|address the reader, as "Écrivez-moi"|
|L:349|Aucune vue ; (plain space)|no-break space before ";"|French typography|
|strings.frame.fr.ts:75|citée de sa propre page|citée sur sa propre page|wrong preposition|
|P:50|Personne ne peut tricher.|Aucune carte n’est visible à l’avance.|overclaims, abrupt|
|P:68|Il pèse le volume de travail|Il tient compte du volume de travail|calque of "weighs"|
|P:70|Les heures n’y arrivent pas|Les heures ne le permettent pas|calque|
|P:98|jette le désaccord|efface le désaccord|literal "throws away"|
|P:111|Sollicitez les discrets|Donnez la parole aux plus réservés|stiff|
|P:113|Le lien ne porte aucune langue|Le lien n’impose aucune langue|calque (also guides/fr/remote-estimation.md:65)|
|P:133|Un nombre fait paraître planifié un élément flou.|Avec un chiffre, un élément flou semble prêt.|English syntax|
|guides/story-points-vs-hours.md:41|a l’air d’une commodité sans conséquence|semble pratique et sans conséquence|calque of "convenience"|
|guides/story-points-vs-hours.md:67|Testez-le : Si|Faites le test : si|calque; capital after colon|
|guides/large-rooms.md:28|La salle garde la règle de la v1|Cette règle|version jargon means nothing to a reader|
|glossary/anchoring.md:13|ne citez aucune taille|n’annoncez aucun chiffre|"taille" reads as clothing size|

## 5. Missing pages
1. "planning poker jira": AC gives "planning poker jira", "planning poker jira free", "poker planning jira", "planning poker online jira". The English post blog/estimate-jira-tickets-with-planning-poker has no French version. Translate it to /fr/blog/; title "Planning poker avec Jira : estimer vos tickets".
2. "cartes planning poker à imprimer": AC in fr, ca and be. No page offers printable cards; add one only if it really carries a printable sheet (product call).

Also: 4 of 6 English blog posts have no French version.

## 6. Reach
- Google France, Canada, Belgium: the site’s "fr" hreflang (lib/landing.ts) serves all three. Put "poker planning" in the start page and guide titles or descriptions, since both orders are searched.
- Quebec (ca): mention OQLF’s "planification poker" and "points de récit" once each on the two glossary pages. No separate ca pages.
- Bing (and engines that draw on it): submit the French URLs in the sitemap through Bing Webmaster Tools (current state unchecked).

## Limits
No volumes. Web search returned mostly English pages: no French SERP ranking. Forum and job wording: not found.
