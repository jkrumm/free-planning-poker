# Landing page back-translation: Simplified Chinese (zh-Hans)

Each string of `apps/site/src/strings.landing.zh.ts` was translated back into English in a separate pass that saw only the translation, then compared with the English source key by key. A row with an empty last column differs in wording only, not in meaning. The room's own messages on the page's tables are the catalogue's, checked by `v9-room-translations`. No native speaker has read this page: it is a draft until one has.

|Key|English source|Back-translation|Fix|
|-|-|-|-|
|`description`|Free planning poker for agile teams: open a room, share the link, estimate story points together. No account, no cap on rounds, open source.|Free planning poker for agile teams: open a room, share the link, and estimate story points together. No account needed, unlimited rounds, open source.||
|`languages`|Language|Language||
|`hero.eyebrow`|Free and open source planning poker|Free open-source planning poker||
|`hero.title`|Estimate together, seated in seconds|Estimate together, seated in a few seconds|Shortened from 几秒钟就能入座 after the 360 px check broke 几秒钟 across two lines; same meaning.|
|`hero.description`|Open a room, share the link, vote. No account and no cap on rounds, and nobody sees a card before the reveal.|Open a room, share the link, start voting. No account needed, unlimited rounds, and before the cards are revealed nobody can see anyone else's card.||
|`hero.figure`|A room at work: six people vote, the cards turn on a spread from 3 to 13, and the second round agrees on 5.|Room in progress: six people voted, after the reveal the spread is 3 to 13, and in the second round everyone agreed on 5.||
|`start.text`|Start planning|Start estimating||
|`join.heading`|Join a room|Join a room||
|`join.label`|Link, number or name|Link, room number or name||
|`join.hint`|Paste an invite link, or type the room's six-digit number or its name.|Paste an invitation link, or enter the room's six-digit number or name.||
|`join.submit`|Join room|Join room||
|`join.invalid`|That is not a room link, number or name. Check it and try again.|This is not a room link, number or name. Please check and try again.||
|`back.heading`|Back to …|Back …||
|`back.all`|The rooms you opened on this device|Rooms you have opened on this device||
|`claims.heading`|Five promises you can check|Five promises that can be verified||
|`claims.description`|Each one is kept by how the product is built, not by a setting.|Each one is guaranteed by how the product is built, not by some setting.||
|`claims.items.0.claim`|From this page to a seat in under 10 seconds|Less than 10 seconds from this page to taking a seat||
|`claims.items.0.fact`|One click on Start planning, one name field, no account and no dialog in between.|Click "Start estimating", fill in a name, no account needed in between, and no pop-ups either.||
|`claims.items.1.claim`|No cap on rounds or rooms, and no ads|No limit on rounds and rooms, and no ads||
|`claims.items.1.fact`|Unlimited rounds and rooms, and 30 players per room where free tiers elsewhere stop at 7 to 10. Nothing is paid.|Unlimited rounds and rooms, 30 players per room, whereas the free versions of other products usually only go up to 7 to 10 people. All free.||
|`claims.items.2.claim`|Nobody sees a vote before the reveal|Nobody can see the votes before the cards are revealed||
|`claims.items.2.fact`|Not even in the browser's network tab: the server holds every card back until the reveal.|Even in the browser's network panel you can't see them: the server holds back every card before the reveal.||
|`claims.items.3.claim`|No account, no cookie, no banner, and no name in any record|No account, no cookies, no pop-up banners, and no names in any record||
|`claims.items.3.fact`|Visits are counted by cookieless Umami. History knows seats by number, never by name.|Visits are counted by Umami, which does not use cookies. The history only identifies seats by number, never by name.||
|`claims.items.4.claim`|A reload never costs you your seat or your vote|Refreshing the page won't make you lose your seat or vote||
|`claims.items.4.fact`|Neither does a sleeping phone or a new version of the server: your seat waits for you.|Neither will your phone going to sleep or the server updating its version: your seat will keep waiting for you.||
|`features.heading`|The real thing, running|A real product, running||
|`features.description`|Every tile is the product's own table on a simulated room, with nothing recorded: no video, no screenshot.|Every piece is the product's own card table running in a simulated room, with no recorded content: no video, and no screenshots either.||
|`features.reveal.title`|The reveal shows the spread|See the spread as soon as cards are revealed||
|`features.reveal.text`|The cards turn in one wave, and the result lists every card with who played it, so the spread is the first thing you read.|All cards are turned over together, and the result lists each card and the person who played it, so the first thing you see is the spread.||
|`features.decks.title`|A deck for every team|Every team has a suitable card deck||
|`features.decks.text`|Fibonacci, modified Fibonacci, T-shirt sizes and powers of two. T-shirt sizes map onto Fibonacci numbers, so every result compares.|Fibonacci, modified Fibonacci, T-shirt sizes and powers of 2. T-shirt sizes correspond to Fibonacci numbers, so every result can be compared.||
|`features.decks.switch`|Deck|Deck||
|`features.decks.names.fibonacci`|Fibonacci|Fibonacci||
|`features.decks.names.modified-fibonacci`|Modified|Modified||
|`features.decks.names.t-shirt`|T-shirt|T-shirt||
|`features.decks.names.powers-of-two`|Powers of 2|Powers of 2||
|`features.grow.title`|From 3 to 30 seats|From 3 to 30 seats||
|`features.grow.text`|The table steps down to smaller seats as the room fills, and an absent seat never holds up the reveal.|When a room has many people the table switches to smaller seats, and absent seats will never hold up the reveal.||
|`features.insights.title`|Insights from every round|Every round brings statistical analysis||
|`features.insights.text`|A seeded room of twelve topics: how often it agreed and which cards it settled on, computed from its rounds.|A sample room containing twelve topics: how often consensus is reached and the card finally settled on are both calculated from the results of each round.||
|`features.insights.agreed`|{agreed} of {rounds}|{agreed} of {rounds} rounds||
|`features.insights.summary`|{label}: {value}|{label}: {value}||
|`features.insights.topics`|{count, plural, one {# topic} other {# topics}}|{count, plural, other {# topics}}||
|`features.invite.title`|A locked room, one link|A locked room, one link||
|`features.invite.text`|Lock a room with a password. The invite link carries it, so whoever has the link walks straight in.|Lock the room with a password. The invitation link carries the password, and whoever gets the link goes straight in.||
|`round.heading`|How a round works|How a round goes||
|`round.description`|Four steps from this page to a decided estimate.|From this page to a settled estimate takes only four steps.||
|`round.step`|{no}. {title}|{no}. {title}||
|`round.steps.0.title`|Start a room|Open a room||
|`round.steps.0.text`|Start planning seats you at once and copies the invite link.|Click "Start estimating" to take a seat instantly, and copy the invitation link.||
|`round.steps.1.title`|Share the link|Share the link||
|`round.steps.1.text`|Your team opens it and types a name. No account, no app.|Team members open the link and enter a name. No account needed, no app to install.||
|`round.steps.2.title`|Vote|Vote||
|`round.steps.2.text`|Everyone picks a card. Nobody sees another card until the reveal.|Everyone picks a card. Before the reveal nobody can see anyone else's card.||
|`round.steps.3.title`|Reveal and decide|Reveal and decide||
|`round.steps.3.text`|Agreement settles the topic by itself. A spread names who voted lowest and highest, and one click settles it or starts a new vote.|When agreement is reached the topic is settled automatically. When there is disagreement, the people who voted lowest and highest are marked, and with one click you set the value or vote again.||
|`open.heading`|Open source, and yours to run|Open source, you can run it yourself||
|`open.text`|Free Planning Poker is open source under the AGPLv3. The room, the API and the database run from one compose file on your own server.|Free Planning Poker is open source under AGPLv3. The room, API and database can run on your own server with one compose file.||
|`open.repository.text`|Source code on GitHub|Source code on GitHub||
|`open.selfHosting.text`|Self-hosting in one compose file|Deploy it yourself with one compose file||
|`open.licence.text`|The licence|License||
|`questionsTitle`|Questions teams ask before they start|Questions teams often ask before they start||
|`questions.0.question`|Is Free Planning Poker really free?|Is Free Planning Poker really free?||
|`questions.0.answer`|Yes. Every feature is free, with no cap on rounds or rooms and no ads. There is no paid plan, and the code is open source.|Yes. All features are free, there is no limit on rounds and rooms, and there are no ads. There is no paid version, and the code is open source.||
|`questions.1.question`|Do I need an account?|Do I need an account?||
|`questions.1.answer`|No. Open a room and share the link; each person types a name. Nothing else is asked.|No. Open a room and share the link, and everyone just enters a name, with no other requirements.||
|`questions.2.question`|How many people fit in a room?|How many people can a room hold?||
|`questions.2.answer`|Up to 30 players and 20 spectators. The person running the meeting can sit out as a spectator.|Up to 30 players and 20 observers. The person hosting the meeting can look on as an observer.||
|`questions.3.question`|Can anyone see my vote before the reveal?|Will anyone see my vote before the reveal?||
|`questions.3.answer`|No. The server keeps every card hidden until the reveal, so not even the network tab of a browser shows a vote someone else cast.|No. The server keeps every card hidden until the reveal, and even if you open the browser's network panel you can't see what others voted.||
|`questions.4.question`|Can I keep a room private?|Can a room be made private?||
|`questions.4.answer`|Yes. Lock it with a password. The invite link carries the password; anyone with only the number or the name has to type it.|Yes. Lock the room with a password. The invitation link carries the password; people who only know the room number or name need to enter it manually.||
|`questions.5.question`|Can we run it on our own server?|Can it be deployed on our own server?||
|`questions.5.answer`|Yes. One compose file starts the room, the API and PostgreSQL. The self-hosting page lists the commands.|Yes. One compose file can start the room, API and PostgreSQL. The self-hosting page lists the commands.||
|`questions.6.question`|What does it record about me?|What information of mine does it record?||
|`questions.6.answer`|Visits are counted by Umami without a cookie. No vote, name, room or password ever reaches analytics, and history knows seats by number.|Visits are counted by Umami, which does not use cookies. Votes, names, rooms and passwords never enter the statistics data, and the history only identifies seats by number.||
|`demo.room`|Team Alpha|Alpha team||
|`demo.topic`|Checkout: pay with a saved card|Checkout: pay with a saved bank card||
|`demo.queue.0`|Export the sprint report as CSV|Export the sprint report as CSV||
|`demo.queue.1`|Dark mode for the settings page|Dark mode for the settings page||
|`demo.topics.reveal`|Search by customer number|Search by customer number||
|`demo.topics.grow`|Quarterly planning: payments team|Quarterly planning: payments team||
|`demo.topics.decks`|Onboarding emails for new teams|Onboarding emails for new teams||
|`demo.topics.invite`|Release notes in the app|In-app release notes||
|`band.title`|Your next estimate starts here|The next estimate starts here||
|`band.text`|One click, one link to share, no account.|One click, one share link, no account needed.||
|`chrome.homeTitle`|Free Planning Poker \| Quick & Easy Estimates|Free Planning Poker \| Estimate quickly and easily||
|`chrome.navLabel`|Main|Main navigation||
|`chrome.footerLabel`|Footer|Footer||
|`chrome.draftLine`|Draft: this page is not published yet.|Draft: this page has not yet been published.||
|`chrome.menuLabel`|Menu|Menu||
|`chrome.theme.group`|Color scheme|Color scheme||
|`chrome.theme.options.light`|Light|Light||
|`chrome.theme.options.dark`|Dark|Dark||
|`chrome.theme.options.auto`|System|Follow system||
|`chrome.start.text`|Start planning|Start estimating||
|`chrome.pages.guide.text`|Guide|Guides||
|`chrome.pages.docs.text`|Docs|Documentation||
|`chrome.pages.statistics.text`|Statistics|Data statistics||
|`chrome.pages.roadmap.text`|Roadmap|Roadmap||
|`chrome.pages.selfHosting.text`|Self-hosting|Self-hosting||
|`chrome.pages.contact.text`|Contact|Contact information||
|`chrome.pages.privacy.text`|Privacy|Privacy policy||
|`chrome.pages.imprint.text`|Imprint|Legal notice||
|`chrome.repository.text`|GitHub|GitHub||
|`chrome.donation.text`|Donate|Donate||
|`chrome.footerColumns.product`|Product|Product||
|`chrome.footerColumns.project`|Project|Project||
|`chrome.footerColumns.legal`|Legal|Legal information||
|`chrome.blog.text`|Blog|Blog||
|`chrome.releases.text`|Releases|Releases||
|`chrome.license.text`|AGPLv3|AGPLv3||
|`chrome.credit`|Created by Johannes Krumm|Created by Johannes Krumm||
|`chrome.backToTop`|Back to Top|Back to top||
|`chrome.vs.indexTitle`|Comparisons|Product comparison||
