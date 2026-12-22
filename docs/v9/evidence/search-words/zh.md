# Simplified Chinese (zh; cn, sg) search memo, 2026-12-22

## 1. Verdict
Mixed. The method and concepts are searched in Chinese (计划扑克, 故事点, 迭代计划会议); tool searches keep English (Planning Poker, Scrum Poker, Jira).
The Chinese tool phrase with real autocomplete support is 敏捷估算扑克 / 敏捷扑克估算, not the bare 计划扑克.
Baidu and Bing matter in China; Singapore is Google. All zh pages are still draft (`apps/site/src/data/landing-languages.ts`, zh `content.draft: true`), so none can rank today.

## 2. Terms
"Glossary" means docs/v9/glossary-i18n.md. BD = Baidu autocomplete, G = Google autocomplete (cn and sg).

|en|say this|never this|evidence|
|-|-|-|-|
|planning poker (game)|计划扑克; name "Planning Poker" once; alias 规划扑克 once|扑克 alone|BD 计划扑克 has its own suggestions; typing 规划扑克 returns 计划扑克 first. Matches|
|planning poker (tool)|敏捷估算扑克, 在线计划扑克|计划扑克工具 as the only phrase|BD 敏捷估算扑克网页版入口, 敏捷扑克估算. **Differs** (glossary has the game only)|
|scrum poker|Scrum Poker (English)|Scrum 扑克|G scrum poker online; BD scrum 扑克 returns only generic scrum. Not in glossary|
|story points|故事点; "Story Point" once|点数 alone, 估点 as a noun|BD 故事点是什么意思, 故事点估算方法; Tencent Cloud, coding.net. Matches|
|estimation|估算, 敏捷估算|估价, 估点 alone|BD 故事点估算, 敏捷估算; G 估点 returns a game. Not in glossary|
|card|牌; 扑克牌 in search text|卡牌|BD 敏捷扑克牌估算. Matches|
|deck|牌组|套牌, 卡组|native pages say 序列 or 牌; no search signal. Matches|
|round|轮|回合|ranking pages say 一轮. Matches|
|reveal|亮牌|揭示, 揭晓|UI term; no autocomplete signal. Matches|
|re-vote|重新投票|复投|no signal. Matches|
|consensus|共识, 达成一致|一致性|no signal. Matches|
|spread|估算分歧 in titles; 跨度 as the in-app label|价差, 离散度|跨度 not found in any query or native result. **Differs for titles only**|
|backlog refinement|需求梳理会; 待办列表梳理 in body|待办列表细化|BD 需求梳理会; Atlassian 待办事项列表梳理. Not in glossary|
|sprint planning|迭代计划会议 (Sprint Planning); 冲刺规划 in body|冲刺计划|BD 迭代计划会议, 迭代计划会的目的; BD 冲刺计划 is study and essay plans. Not in glossary|
|T-shirt sizes|T 恤尺码; T恤估算法 for search|衬衫尺码|BD t恤估算法, T恤尺码估算法. Not in glossary|
|velocity|速率（Velocity）; name 速度 once|速率 alone as a query target|ONES says 速率, Atlassian 速度; BD 团队速率 has no matching suggestion. Not in glossary|
|room|房间|会议室|UI term. Matches|
|facilitator|主持人|引导师, 协调员|ranking pages say 主持人. Not in glossary|
|spectator|观众|旁听者|no signal. Matches|

Address stays 你. English that stays English: Sprint Planning, Scrum Master, Jira, Planning Poker. Forum and job-ad usage: job texts not found.

## 3. Page map
The layout appends " | Free Planning Poker" to titles without the name (`apps/site/src/layouts/base.astro:47-48`), so keep the Chinese part short. "=" means H1 equals title.

|address|main phrase|title|H1|description|
|-|-|-|-|-|
|/zh|敏捷估算扑克|敏捷估算扑克 | Free Planning Poker|估算你的故事点|免费开源的在线计划扑克（Scrum Poker）。开房间、发链接，团队暗中投票、一起亮牌，无需注册。|
|/zh/guide|计划扑克怎么玩|计划扑克怎么玩：完整指南|计划扑克：原理与玩法|计划扑克的步骤、牌组、故事点与估算分歧，远程和大团队怎么做，常见错误有哪些。|
|/zh/guides/decks|敏捷扑克牌怎么选|敏捷扑克牌组怎么选？|=|斐波那契、修正斐波那契、T 恤尺码、2 的幂和自定义牌组各适合什么场景，? 牌是什么意思。|
|/zh/guides/large-rooms|多人敏捷估算|多人敏捷估算：10 到 30 人怎么开|=|何时拆分团队、谁投票、谁亮牌，以及房间如何处理最多 30 名玩家。|
|/zh/guides/remote-estimation|远程团队敏捷估算|远程团队敏捷估算会议怎么开|=|会前发清单、暗中投票、一起亮牌、先听最高和最低，说不清的先搁置。|
|/zh/guides/story-points-vs-hours|故事点和工时的区别|故事点和工时的区别：该用哪个？|=|待办列表用故事点估大小，固定日期和计费工作用小时，两者不要按固定比例换算。|
|/zh/guides/when-a-spread-means-split|估算分歧大怎么办|估算分歧大时，该不该拆分故事？|=|该拆分而不是重投的三个信号，以及亮牌后房间显示什么。|
|/zh/glossary/planning-poker|什么是计划扑克|什么是计划扑克？|=|计划扑克（Planning Poker）是敏捷估算方法：每人私下选牌、同时亮牌，再讨论差距。|
|/zh/glossary/story-points|故事点是什么意思|故事点是什么意思？|=|故事点（Story Point）衡量用户故事的相对工作量，综合复杂度、风险和工作总量。|
|/zh/glossary/fibonacci-sequence|故事点 斐波那契|故事点为什么用斐波那契数列|=|1、2、3、5、8、13、21 的间隔随不确定性变大，团队不必争 6 还是 7。|
|/zh/glossary/t-shirt-sizing|T恤估算法|T 恤尺码估算法|=|用 XS 到 XXL 代替数字做相对估算，适合待办列表初筛，不能直接算速率。|
|/zh/glossary/relative-estimation|相对估算（敏捷）|敏捷相对估算是什么？|=|和团队熟悉的工作作比较来定大小，而不是预测要花多少小时。|
|/zh/glossary/velocity|团队速率|敏捷团队速率（Velocity）是什么|=|速率是团队一个冲刺完成的工作量，通常按故事点计，用于预测而不是考核。|
|/zh/glossary/sprint-planning|迭代计划会议|迭代计划会议（Sprint Planning）|=|开启一个冲刺的 Scrum 事件：团队商定目标、挑选工作并规划怎么做。|
|/zh/glossary/backlog-refinement|需求梳理会|需求梳理会（Backlog Refinement）|=|持续拆分和细化待办事项，直到它们小而清晰、可以排进冲刺。|
|/zh/glossary/consensus|计划扑克 共识|计划扑克里的“共识”指什么？|=|团队一致到足以使用这个估算就够了，不要求每张牌都一样。|
|/zh/glossary/spread|估算跨度|估算跨度：最低牌与最高牌|=|跨度是一轮里最低牌到最高牌的范围，指出谁应该先开口。|
|/zh/glossary/re-vote|计划扑克 重新投票|计划扑克何时重新投票？|=|讨论第一次亮牌后，对同一条目再投一轮；通常一到三轮就够。|
|/zh/glossary/anchoring|估算中的锚定效应|估算中的锚定效应|=|先听到的数字会拉偏后面的估算，计划扑克用暗中出牌来避免。|
|/zh/vs/<tool>|<Tool> 替代工具|<Tool> 替代工具对比|Free Planning Poker 与 <Tool> 对比|<Tool> 的限制与价格，对照 Free Planning Poker 的做法，每条事实附日期和链接。|
|/zh/blog/how-long-should-a-planning-poker-round-take|估算会议时间|估算会议时间：一轮该多久？|=|没有官方标准。每项两到三分钟可作起点，附时间预算和测量办法。|
|/zh/blog/team-never-agrees-on-an-estimate|团队估算不一致|团队估算总是不一致怎么办？|=|单个条目卡住就再投一轮或搁置；多数条目分歧，先查参照故事和完成定义。|
|/zh/docs|Free Planning Poker 使用说明|Free Planning Poker 使用文档|文档|开房间、玩一轮、管理房间，以及出问题时怎么办，一个功能一页。|

vs: one row per tool (kollabe, parabol, planitpoker, planning-poker-online, planningpoker-live, scrumpokerplay, theplanningpoker); 替代工具 phrasing is not verified by autocomplete. The four English blog posts without a zh file have no row.

## 4. Text that fails a native ear
Paths are under apps/site/src.

|file:line|now|better|why|
|-|-|-|-|
|strings.landing.zh.ts:106|用 scrum poker 估算你的故事点|用 Scrum Poker 在线估算故事点|lower-case calque, 你的 is English|
|:110|估算你的故事点|在线估算故事点|same possessive|
|:116|深受全球敏捷团队喜爱|敏捷团队都在用|advertising boast; the English is one too|
|:134|这就是完整的一轮。|一轮就这么简单。|word-for-word|
|:135|你的团队在任何浏览器里都能进入这同一张牌桌。|团队用任意浏览器就能坐到这张牌桌前。|这同一张 is English order|
|:146|功能齐全|该有的功能都有|spec-sheet register|
|:164|议题可选|议题可填可不填|reads as "topics selectable"|
|:96|构建于 {basalt} 与 {rollhook}|基于 {basalt} 和 {rollhook} 构建|calque of "Built with"|
|:231|进房间只需要一个名字|进房间只需填个名字|reads as needing one name|
|:237|亮牌前牌不离开服务器。|亮牌前，别人的浏览器收不到任何牌面。|"card leaves server" is opaque|
|content/pillar/zh/guide.md:49|暗牌为防锚定|暗中选牌是为了避免锚定|clipped, semi-classical|
|content/pillar/zh/guide.md:65|为何不用 1 到 21 每个数？|为什么不把 1 到 21 的数字全用上？|broken noun phrase|
|content/pillar/zh/guide.md:127|**只听两端** 再重投。|**先听两端**，再重新投票。|"only listen" is wrong|
|content/pillar/zh/guide.md:134|记下数字，什么也没学到。|数字是记下了，团队却什么也没弄明白。|translated punchline|
|content/pillar/zh/guide.md:146|别指望它是预测机器。|别指望它能准确预测。|calque|
|content/guides/zh/story-points-vs-hours.md:43|点与小时是分散值，不是系数。|点数和小时的对应是一个范围，不是固定系数。|meaningless as written|
|content/guides/zh/story-points-vs-hours.md:65|值得听一听的反对意见|也听听反对意见|stacked English-style modifier|
|content/guides/zh/story-points-vs-hours.md:69|以此检验：|可以这样检验：|stiff|
|content/guides/zh/remote-estimation.md:63|混合最难。|一部分现场、一部分远程，最难办。|混合 has no noun|
|content/guides/zh/large-rooms.md:32|10 到 30 个座位时房间做什么|10 到 30 人时，房间有哪些变化|English word order|
|content/guides/zh/large-rooms.md:3|不让大家干等一个人|不让所有人干等某一个人|reads as "one person waits"|
|content/glossary/zh/sprint-planning.md:13|到冲刺规划时才第一次出现的大小|等到冲刺规划时才给出估算|大小 as a noun is a calque of "size"|
|content/vs/zh/planning-poker-online.md:3|免费局限 9 轮、5 个事项|免费版限 9 轮、5 个事项|免费局限 is not Chinese|
|content/vs/zh/parabol.md:107|在这里没有会被用满的套餐。|这里没有套餐，也就没有额度可用完。|literal "plan to run out of"|

Typography is sound: full-width punctuation and spaces around Latin words; half-width ? is right where it names the card.

## 5. Missing pages
1. **计划扑克 compared with 亲和估算, T 恤尺码 and 宽带德尔菲 (敏捷估算方法怎么选).** BD: 计划扑克和德尔菲的区别, 计划扑克和亲和估算的区别, 计划扑克和宽带德尔菲的区别, 宽带德尔菲和计划扑克, 敏捷估算一般采用什么估算方法, 敏捷估算什么时候采用亲和估算. The pillar mentions Delphi in one sentence; no page covers affinity estimation.
2. **Jira 里怎么做 Planning Poker.** G (cn and sg, English): planning poker jira / plugin / cloud / free. The English post `content/blog/estimate-jira-tickets-with-planning-poker.mdx` has no zh file. The Chinese query "jira 故事点" showed no matching suggestion, so this rests on English typing.

## 6. Reach
- **Baidu** (cn, 48.9% in Nov 2026, [Statcounter](https://gs.statcounter.com/search-engine-market-share/all/china)): the owner has to try a Baidu account and site verification in 百度搜索资源平台; it needs a phone number, real-name verification, and EU numbers are reported refused ([guide](https://indexinchina.com/baidu/webmaster-tools/), third party, unverified). Do not spend on ICP for this. Also check that the host loads from mainland China (not tested).
- **Bing** (cn, 20.4%, same source): import the site into Bing Webmaster Tools; IndexNow (`apps/site/scripts/indexnow.ts`) reaches Bing, not Baidu.
- **Google** (sg, about 92%, [Statcounter](https://gs.statcounter.com/search-engine-market-share/all/singapore); cn 8.7%): sg needs the zh-Hans hreflang that publishing adds; expect many sg searches in English.

## Limits
Bing autocomplete returned empty (HTTP 204) and Bing CN result pages gave nothing readable. Baidu result titles were readable for 计划扑克 only (脉脉, CSDN, 知乎 first). Other ranking evidence comes from a general web search tool, not from a Chinese results page: Praxis (规划扑克), UPerform (计划扑克/敏捷估算扑克), Atlassian zh (故事点, Planning Poker), Tencent Cloud, planningpokerweb.com/zh. No search volumes.
