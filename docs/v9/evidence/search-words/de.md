# German (de; de, at, ch)

## 1. Verdict
Mixed. The method keeps its English names (Planning Poker, Scrum Poker, Story Points, Refinement, Velocity); the action and the question are German (schätzen, Aufwandsschätzung, Karten, „was sind“).
Autocomplete (AC) barely differs by market. Address stays „du“ (TeamRetro uses „Sie“, komplexitaeter „ihr“).

## 2. Terms

|English|say this|never this|evidence|
|-|-|-|-|
|planning poker|Planning Poker|„Schätzpoker“, „Planungspoker“ in titles|AC: none for „Schätzpoker“; Wikipedia says „Planungspoker“ once|
|scrum poker|Scrum Poker (second name)|drop it|AC „scrum poker online/karten“|
|story points|Story Points|„Storypoints“, „Story-Punkte“|AC; TeamRetro alone writes „Story-Punkte“|
|estimate / estimation|schätzen, Aufwandsschätzung|„Estimation“ alone|AC „aufwandsschätzung methoden“, „story points schätzen“|
|card|Karte|—|all native pages|
|deck|**Kartenset** (differs: glossary „Kartensatz“; keep that in the room if wanted)|„Deck“|AC „planning poker kartenset“; t2informatik, komplexitaeter|
|round|Runde, Schätzrunde|—|tngtech „Schätzrunde“|
|reveal|aufdecken|„enthüllen“|t2informatik, inwerken|
|re-vote|neu abstimmen; in prose „erneut schätzen“|„Re-Vote“|inwerken „erneut geschätzt“|
|consensus|Konsens in search text, Einigkeit in UI (differs)|—|t2informatik, inwerken „Konsens“|
|spread|Streuung|„Spread“|no search signal|
|backlog refinement|Backlog Refinement, Refinement|„Backlog-Verfeinerung“|AC „backlog refinement deutsch“|
|sprint planning|Sprint Planning|„Sprintplanung“ in titles|AC|
|T-shirt sizes|T-Shirt-Größen (+ „T-Shirt Sizing“, differs)|—|AC „t-shirt sizing“, „t shirt größen schätzen“|
|velocity|Velocity|„Geschwindigkeit“|AC „velocity scrum berechnen“|
|room|Raum|—|scrumpoker-online.org/de|
|facilitator|Moderation, Moderator|„Facilitator“|inwerken|
|spectator|Zuschauer|—|no external evidence found|

Unmarked rows match docs/v9/glossary-i18n.md.

Limit: the web search used is not a Google.de results page and leaned English. Native pages seen: t2informatik, projektmagazin, inwerken, tngtech, agile-heroes, komplexitaeter; and tool makers. German Wikipedia has no own article: „Planning Poker“ redirects to „Scrum#Planungspoker“. German forum or job wording: not found.

## 3. Page map
The site appends „ | Free Planning Poker“ (22 characters) unless the title holds that name (apps/site/src/layouts/base.astro:47), so most titles below are at most 38. Guide and glossary stop targeting the start page’s „Planning Poker online“.

|address|phrase|title|H1|description|
|-|-|-|-|-|
|/de|planning poker online kostenlos|Planning Poker online kostenlos | Scrum Poker ohne Anmeldung|Planning Poker online: Story Points im Team schätzen|Kostenloses Scrum Poker: Link teilen, verdeckt abstimmen, gemeinsam aufdecken. Ohne Anmeldung, Open Source.|
|/de/guide|planning poker anleitung|Planning Poker Anleitung: Ablauf|Planning Poker: Ablauf und Regeln|Schritt für Schritt: Karten, Story Points, Streuung, verteilte und große Teams, typische Fehler.|
|/de/guides/decks|planning poker karten|Planning Poker Karten und Zahlen|Planning-Poker-Karten: welches Kartenset?|Fibonacci, T-Shirt-Größen, Zweierpotenzen oder eigene Werte: was wann passt.|
|/de/guides/large-rooms|planning poker große teams|Planning Poker mit großen Teams|Planning Poker mit 10 bis 30 Personen|Wann ihr aufteilt, wer abstimmt, wer aufdeckt und wie ihr das Tempo haltet.|
|/de/guides/remote-estimation|planning poker remote|Planning Poker remote: so geht’s|Remote schätzen mit Planning Poker|Vorbereitung, Ablauf pro Thema, Zeitzonen und was verteilt schiefgeht.|
|/de/guides/story-points-vs-hours|story points in stunden umrechnen|Story Points in Stunden umrechnen?|Story Points oder Stunden?|Warum ein fester Faktor nicht trägt und wie ihr trotzdem zu einem Termin kommt.|
|/de/guides/when-a-spread-means-split|user story aufteilen|User Story aufteilen: wann?|Große Streuung: Wann die Story teilen?|Drei Zeichen beim Planning Poker, dass eine Story zu groß ist.|
|/de/glossary/planning-poker|was ist planning poker|Was ist Planning Poker (Scrum Poker)?|Was ist Planning Poker?|Definition: das Schätzverfahren, bei dem alle verdeckt wählen und gemeinsam aufdecken.|
|/de/glossary/story-points|was sind story points|Was sind Story Points? Erklärung|Story Points|Die Einheit für relativen Aufwand: Komplexität, Risiko und Menge statt Stunden.|
|/de/glossary/fibonacci-sequence|fibonacci scrum|Fibonacci in Scrum: die Zahlen|Fibonacci-Folge beim Schätzen|Warum die Karten 1, 2, 3, 5, 8, 13, 21 zeigen.|
|/de/glossary/t-shirt-sizing|t-shirt sizing|T-Shirt Sizing: Größen schätzen|T-Shirt-Größen (T-Shirt Sizing)|Relativ schätzen mit XS bis XL: wann es reicht und wann nicht.|
|/de/glossary/backlog-refinement|backlog refinement deutsch|Backlog Refinement: Definition|Backlog Refinement|Was im Refinement passiert und wer die Größen schätzt.|
|/de/glossary/sprint-planning|sprint planning ablauf|Sprint Planning: Ablauf in Kürze|Sprint Planning|Wer mitmacht und wie Sprint-Ziel und Auswahl entstehen.|
|/de/glossary/velocity|velocity scrum berechnen|Velocity in Scrum berechnen|Velocity|Bedeutung, Rechenbeispiel und warum Teams sie nicht vergleichen sollten.|
|/de/glossary/relative-estimation|relative schätzung|Relative Schätzung: Erklärung|Relative Schätzung|Aufwand im Vergleich zu bekannter Arbeit schätzen statt in Stunden.|
|/de/glossary/consensus|planning poker konsens|Konsens beim Planning Poker|Einigkeit (Konsens)|Wie viel Übereinstimmung für eine Schätzung reicht.|
|/de/glossary/spread|streuung der schätzungen|Streuung der Schätzungen|Streuung|Was der Abstand zwischen niedrigster und höchster Karte verrät.|
|/de/glossary/re-vote|erneut schätzen planning poker|Erneut schätzen: zweite Abstimmung|Noch einmal abstimmen|Wann sich eine zweite Runde zum selben Thema lohnt.|
|/de/glossary/anchoring|ankereffekt schätzen|Ankereffekt beim Schätzen|Ankereffekt|Warum die erste genannte Zahl alle anderen zieht.|
|/de/vs/{tool}|{tool} alternative|{Tool}-Alternative: Free Planning Poker|{Tool} und Free Planning Poker im Vergleich|Grenzen, Konto, Cookies und Preise von {Tool}, mit Quelle und Lesedatum.|
|/de/blog/how-long-should-a-planning-poker-round-take|planning poker dauer|Wie lange dauert Planning Poker?|Wie lange sollte eine Runde dauern?|Ein Zeitbudget zum Ausprobieren und wie du deine Runden misst.|
|/de/blog/team-never-agrees-on-an-estimate|team einigt sich nicht schätzen|Team wird sich beim Schätzen nie einig|Was tun, wenn das Team sich nie einigt?|Ein festgefahrenes Thema lösen und die Ursache bei vielen finden.|
|(EN only) …/estimate-jira-tickets-with-planning-poker|planning poker jira|Planning Poker für Jira ohne Plugin|Jira-Tickets mit Planning Poker schätzen|Tickets einfügen oder CSV importieren, schätzen, Werte selbst zurückkopieren.|
|(EN only) …/how-to-estimate-a-story-you-do-not-understand|user story unklar schätzen|Unklare User Story schätzen?|Eine Story schätzen, die niemand versteht|Unbekanntes benennen, teilen oder Spike, dann abstimmen.|
|(EN only) …/is-agile-dead|ist agile tot|Ist Agile tot?|Ist Agile tot?|Was von agilen Ritualen bleibt und was sich lohnt.|
|(EN only) …/why-still-estimate|noestimates|#NoEstimates: warum noch schätzen?|Warum noch schätzen?|Der Wert liegt im Gespräch, nicht in der Zahl.|
|/de/docs|(Eigenmarke) doku|Free Planning Poker: Dokumentation|Dokumentation|Raum öffnen, Runde spielen, Raum verwalten, Fehler beheben.|

## 4. Text that fails a native ear
Files under apps/site/src (master): L strings.landing.de.ts, G content/pillar/de/guide.md, R content/guides/de/remote-estimation.md, B …/large-rooms.md, D …/decks.md, T content/glossary/de/t-shirt-sizing.md, N content/blog/de/team-never-agrees-on-an-estimate.md, K content/vs/de/kollabe.md.

|file:line|now|better|why|
|-|-|-|-|
|L106|Teile einen Link und plane|Link teilen, losschätzen|calque; repeats in hero, close|
|L135|Das ist eine ganze Runde.|So schnell geht eine Runde.|calque of “a whole round”|
|L136|…genau diesen Tisch, aus jedem Browser.|…genau diesen Tisch, in jedem Browser.|wrong preposition|
|L141|Zuerst erklären die niedrigste und die höchste Karte|Wer am niedrigsten und höchsten liegt, erklärt zuerst|cards cannot explain|
|L172|Wirf ein Emoji zu jemandem|Wirf jemandem ein Emoji zu|English order|
|L182|Schau ohne Karte zu. Mit einem Klick mitstimmen.|…und stimm mit einem Klick mit.|mood breaks|
|L186|Stellt … ein oder deckt auf|Stell einen Countdown ein oder lass automatisch aufdecken|ihr among du|
|L196|ein Name … mit seiner Zahl|ein Kürzel (bis 8 Zeichen) mit zugehöriger Zahl|unreadable|
|L207|Dein Planungstool anbinden|Tickets aus deinem Tool übernehmen|„anbinden“ promises an integration|
|G21|die Zahl ist Nebenprodukt|die Zahl ist nur ein Nebenprodukt|missing article|
|G55|Gute Abstände wachsen mit|Bei einer guten Skala wachsen die Abstände nach oben|dangling „mit“|
|G65|Feine Stufen, feiner Streit|Feine Stufen führen zu kleinlichem Streit|slogan calque|
|G43|Über die Enden sprechen|Die Ausreißer erklären lassen|„Enden“ for extremes; also guides, blog|
|G77|sie zählen mehr als Worte|sie helfen mehr als jede Definition|calque|
|G144|Die Belege sind bescheiden.|Die Studienlage ist dünn.|“modest evidence”|
|G31|Stories|Storys|other pages write „Storys“|
|R48|Die niedrigste und die höchste Stimme erklären … wie sie denken|Wer am niedrigsten und höchsten lag, erklärt, warum|votes do not think|
|B25|Erst aufteilen, wenn die Arbeit es zulässt.|Zuerst aufteilen, wenn die Arbeit es zulässt.|says the opposite (“only when”)|
|D38|Hinter der Beschriftung jeder Karte steht eine Zahl|Jeder Karte ist intern eine Zahl zugeordnet|literal “behind the label”|
|N33|schlage der Median den Durchschnitt|ist der Median besser als der Durchschnitt|reads as error|

## 5. Missing pages
1. **Magic Estimation** (/de/glossary/magic-estimation). AC: „magic estimation“ plus „ablauf“, „online“, „methode“, „vs planning poker“; native explainers from komplexitaeter, meetingguru, pureconsultant.
2. **Printable cards** („planning poker karten pdf“, „zum ausdrucken“, „vorlage“; ch also „cards printable“). The page needs a real PDF, or do not build it.

## 6. Reach
- **Google** (de, at, ch): publish. Both German flags are `draft: true` (apps/site/src/data/landing-languages.ts), so production has no German page. One `de` hreflang covers all three markets; a native read comes first.
- **Bing** (also feeds DuckDuckGo): submit the sitemap in Bing Webmaster Tools.
- **Switzerland**: no separate page; „ß“ versus „ss“ does not justify one.
