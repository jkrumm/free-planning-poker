# Spanish search words (es, mx, ar, co)

## 1. Verdict
Mixed. The method stays English ("planning poker", "scrum poker", "story points", "sprint planning"); questions and explanations are Spanish ("que es planning poker", "puntos de historia scrum").
Address "tú", no "vosotros". Autocomplete (hl=es; 40+ seeds in es, mx, ar, co, then 32 in es, mx) showed no market differences; that may be the endpoint, so regional wording is not proven either way.

## 2. Terms
"G" = differs from or is absent in `docs/v9/glossary-i18n.md`. AC = autocomplete.

|English|say this|never this|evidence|
|-|-|-|-|
|planning poker|planning poker|póker de planificación in titles|AC: many variants vs the bare Spanish phrase only|
|scrum poker (G)|scrum poker|póker scrum in prose|AC "scrum poker online", "poker scrum"|
|story points|puntos de historia; add "(story points)" once (G)|puntos de relato|AC both; Atlassian es title|
|estimate / estimation (G)|estimar / estimación ágil|cotizar, presupuestar|AC "tecnicas de estimacion agil"|
|card|carta|naipe, tarjeta|AC "cartas planning poker"|
|deck|baraja|mazo, deck|glossary; native use not found|
|round|ronda|vuelta|glossary; not found in AC|
|reveal|revelar|destapar|result snippets "se revelan"|
|re-vote (G: glossary page says "Nueva votación")|votar de nuevo, volver a votar|revotar|not found|
|consensus|consenso|unanimidad|not found|
|spread|dispersión|rango, brecha as term|not found|
|backlog refinement (G)|refinamiento del backlog; "grooming" once|mantenimiento de la pila|AC, Scrum.org es, Miro es|
|sprint planning (G)|sprint planning (planificación del sprint)|planeación alone|AC both, English far richer|
|T-shirt sizes (G)|tallas de camiseta; "T-shirt sizing" once|tallas de polera|AC "estimacion por tallas de camiseta", "t shirt sizing scrum"|
|velocity (G)|velocidad del equipo|rapidez|AC "velocidad scrum"|
|room|sala|cuarto, habitación|glossary|
|facilitator (G)|facilitador, quien modera|animador|not found|
|spectator|espectador|mirón|glossary; "observador" in competitor text|

## 3. Page map
`title` is the frontmatter value: `base.astro:47` adds " | Free Planning Poker" (22 characters), hence at most 38; titles holding the name get no suffix. "=" means H1 is the title.

|address|phrase|title|H1|description|
|-|-|-|-|-|
|/es|planning poker online|Free Planning Poker online \| Scrum poker sin registro|Estima tus puntos de historia|Planning poker online gratis para tu equipo scrum. Comparte un enlace y a estimar: sin registro, rondas ilimitadas, código abierto.|
|/es/guide|planning poker cómo funciona|Planning poker: cómo funciona|Cómo se hace un planning poker|La ronda paso a paso, las cartas, qué hacer si los votos difieren y los errores habituales.|
|/es/guides/decks|cartas planning poker|Cartas de planning poker: barajas|=|Fibonacci, tallas de camiseta o potencias de dos: cuándo usar cada baraja.|
|/es/guides/large-rooms|planning poker equipos grandes|Planning poker en equipos grandes|=|Estimar con 10 a 30 personas: quién vota, quién revela, cómo seguir el ritmo.|
|/es/guides/remote-estimation|planning poker remoto|Planning poker en remoto: paso a paso|=|Estimación a distancia: antes, durante y después de la llamada.|
|/es/guides/story-points-vs-hours|story points vs horas|¿Story points u horas para estimar?|=|Cuándo usar puntos de historia y cuándo horas, y por qué no conviene una tasa de conversión.|
|/es/guides/when-a-spread-means-split|dividir historias de usuario|Cuándo dividir una historia de usuario|=|Tres señales para dividir una historia en vez de volver a votar.|
|/es/glossary/planning-poker|qué es planning poker|¿Qué es el planning poker?|=|El planning poker o scrum poker es una técnica de estimación ágil: cartas en secreto, reveladas a la vez.|
|/es/glossary/story-points|puntos de historia scrum|Puntos de historia (story points)|=|Qué son los puntos de historia en scrum: esfuerzo relativo, complejidad y riesgo, no horas.|
|/es/glossary/fibonacci-sequence|secuencia fibonacci scrum|Secuencia de Fibonacci en scrum|=|Por qué las cartas usan 1, 2, 3, 5, 8, 13, 21 y qué significan los huecos.|
|/es/glossary/t-shirt-sizing|estimación por tallas de camiseta|Estimación por tallas de camiseta|=|T-shirt sizing: estimar de XS a XL para una primera pasada por el backlog.|
|/es/glossary/velocity|velocidad del equipo scrum|Velocidad del equipo en scrum|=|Qué es la velocidad, cómo se calcula con varios sprints y para qué no sirve.|
|/es/glossary/sprint-planning|sprint planning|Sprint planning (planificación)|=|Qué es la planificación del sprint en scrum, quién participa y qué se decide.|
|/es/glossary/backlog-refinement|refinamiento del backlog|Refinamiento del backlog (grooming)|=|Qué es el backlog refinement: dividir y aclarar elementos antes de planificarlos.|
|/es/glossary/relative-estimation|estimación relativa|Estimación relativa en scrum|=|Estimar comparando con trabajo conocido, en lugar de predecir horas.|
|/es/glossary/anchoring|sesgo de anclaje en estimación|Sesgo de anclaje al estimar|=|Cómo la primera cifra arrastra las demás y por qué las cartas van ocultas.|
|/es/glossary/consensus|consenso en planning poker|Consenso en planning poker|=|Qué acuerdo basta para dar una estimación por buena.|
|/es/glossary/spread|dispersión de votos|Dispersión de votos|=|La distancia entre la carta más baja y la más alta, y qué indica.|
|/es/glossary/re-vote|volver a votar en planning poker|Volver a votar una estimación|=|Cuándo repetir la votación y cuándo parar.|
|/es/vs/<tool>|alternativa a <tool>|Free Planning Poker vs <tool>|=|Alternativa a <tool>: sus límites según su página, con fecha y fuente.|
|/es/blog/how-long-should-a-planning-poker-round-take|cuánto dura un planning poker|¿Cuánto dura un planning poker?|=|Ninguna norma fija el tiempo: qué dicen las fuentes y cómo medir el tuyo.|
|/es/blog/team-never-agrees-on-an-estimate|el equipo no se pone de acuerdo|Cuando el equipo no llega a un acuerdo|=|Cómo cerrar una historia atascada y encontrar la causa si pasa con casi todas.|
|/es/docs|documentación / cómo usar la sala|Documentación: cómo usar la sala|=|Abrir una sala, jugar una ronda, gestionarla y resolver problemas, una función por página.|

Pillar H1 = its `heading` field.

## 4. Text that fails a native ear
Paths under `apps/site/src/`; article paths under `content/`.

|file:line|now|better|why|
|-|-|-|-|
|strings.landing.es.ts:116|Equipos ágiles de todo el mundo lo adoran|Lo usan equipos ágiles de todo el mundo|calque, hype|
|strings.landing.es.ts:134|Esa es una ronda completa.|Así es una ronda completa.|calque|
|strings.landing.es.ts:139|Primero explican la carta más baja y la más alta|Primero explican quienes sacaron la carta más baja y la más alta|subject missing|
|strings.landing.es.ts:146|Con todo incluido|Todo lo que incluye|travel cliché|
|strings.landing.es.ts:200|Teléfono, tablet o laptop|Móvil, tableta o portátil|anglicisms|
|strings.landing.es.ts:205|Integra tu herramienta de planificación|Trae los tickets de tu gestor|overpromises|
|strings.landing.es.ts:111|Comparte un enlace y planifica.|Comparte un enlace y a estimar.|wrong verb|
|strings.landing.es.ts:119|Unirse a una sala existente|Entrar en una sala|stiff|
|strings.pages.es.ts:42|¡Me encantará saber de ti!|¡Escríbeme!|calque|
|pillar/es/guide.md:35|Presenta un elemento el product owner.|El product owner presenta un elemento.|inverted order|
|pillar/es/guide.md:36|Pregunta hasta saber qué hace falta|El equipo pregunta hasta saber qué hace falta|reads as a noun|
|pillar/es/guide.md:77|Amplia, el equipo no ve el mismo trabajo|Si es amplia, el equipo no está viendo el mismo trabajo|dangling adjective|
|pillar/es/guide.md:103|Pesa más quien conoce el código que la mayoría|La opinión de quien conoce el código pesa más que la mayoría|garbled|
|pillar/es/guide.md:112|Hacer la media de un desacuerdo|Promediar cuando no hay acuerdo|calque|
|pillar/es/guide.md:122|Esas tareas llevaron además más esfuerzo|Además, esas tareas costaron más esfuerzo|unnatural|
|guides/es/remote-estimation.md:26|Una sala nueva es un clic|Crear una sala es cuestión de un clic|calque|
|guides/es/remote-estimation.md:65|Un equipo remoto primero|Un equipo que da prioridad al remoto|calque|
|guides/es/story-points-vs-hours.md:45|responsables de dimensionarlo|responsables de estimar su tamaño|calque|
|guides/es/decks.md:46|son para dar forma e ir rápido|sirven para orientarse deprisa|calque|
|guides/es/decks.md:54|lee las cartas así|interpreta así las cartas|calque|
|guides/es/large-rooms.md:26|La Scrum Master dirige la sesión|El Scrum Master dirige la sesión|gender|
|guides/es/large-rooms.md:28|la regla de la v1|(delete)|jargon|
|guides/es/when-a-spread-means-split.md:32|La propia sala ofrece la decisión.|La sala también propone el valor final.|opaque|
|vs/es/planning-poker-online.md:96|Llega a tu gestor de tareas.|Se conecta con tu gestor de tareas.|reads as "it arrives"|
|vs/es/planning-poker-online.md:100|Nada se agota.|No hay cupos.|calque|

Also `glossary/es/planning-poker.md` description opens "Planning poker online:", a false definition of the method.

## 5. Missing pages
- **Printable cards** ("cartas planning poker", "cartas para planning poker", "planning poker cartas"): AC suggests all three, and redbooth.com/es ranks with "cartas gratis para imprimir". Our deck guide offers nothing to print.
- **Estimation techniques compared** ("tecnicas de estimacion agil", "técnicas de estimación de software"): AC, with TeamRetro es and ClickUp es ranking.

## 6. Reach
- **Google, all four markets:** one neutral Spanish page, with "scrum poker" in title or description; no country variants on this evidence.
- **Bing:** not tested. It needs the same exact-phrase titles.
- **Spain and Latin America:** avoid region-only words ("ordenador", "planeación") where "portátil" or "planificación" serve both.

Limits: search returned mostly English pages (no country SERP); Spanish forum and job text not found.
