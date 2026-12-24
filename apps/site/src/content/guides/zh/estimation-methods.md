---
title: "敏捷估算方法怎么选：计划扑克还是其他？"
description: "计划扑克、亲和估算、Magic Estimation、T 恤尺码和宽带德尔菲对比：待办规模、人数、时间、结果和步骤。"
published: 2026-12-23
updated: 2026-12-23
draft: false
questions:
  - question: "待办事项很多时哪种方法最快？"
    answer: "Magic Estimation 和亲和估算能在一次会议里过完很多条目，因为大家静默摆放，之后只讨论少数几条。"
  - question: "计划扑克能和其他方法结合吗？"
    answer: "可以。先用亲和估算或 Magic Estimation 给整个待办列表一个粗略大小，再对即将开工、有争议、大得意外或重要的条目用计划扑克。"
  - question: "T 恤尺码和计划扑克是两种方法吗？"
    answer: "不一定。不用牌也能按尺码分类，尺码同时也是一种可以用来打计划扑克的牌组。"
---

团队该用哪种估算方法？条目不多又需要讨论时，用[计划扑克](/glossary/planning-poker)。当待办规模、人数、时间或你要的结果指向另外四种时再换：条目多到无法逐条过就用亲和估算；一次短会要给 100 条以上一个初始数字就用 Magic Estimation；团队刚接触相对估算就用 T 恤尺码；项目批准前需要任务分解和区间就用宽带德尔菲。

|方法|待办规模；人员|时间；结果|
|-|-|-|
|计划扑克|少量需要讨论的条目；做这项工作的人|目标每小时约 20 条；故事点|
|亲和估算|多到无法逐条处理；做这项工作的人|每小时约 60 条，有时超过 100 条；粗略点数和待讨论清单|
|Magic Estimation|100 到 200 条；团队，产品负责人旁观|预告 10 到 15 分钟；每个故事在刻度上的位置|
|T 恤尺码|第一轮粗筛；无数据|无数据；S、M、L 等尺码|
|宽带德尔菲|至多几十个任务；主持人、项目经理、2 到 4 名估算者|多次会议加准备；任务清单和小时区间|

每个数字的来源见对应方法的小节。

## 亲和估算

亲和估算由做工作的人把条目归到故事点数值下，大部分时间保持安静（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/affinity-estimation)，本节来源）。

1. 把故事点数值从小到大排成列。
2. 有人简短读出一个条目。
3. 一名估算者不说话，把它放到某个数值下。
4. 其他人可以静默地移动一次。
5. 如果有人想第二次移动，就放进讨论堆。
6. 用计划扑克估算这一堆。

当条目多到无法逐条估算时，它比计划扑克更合适。团队通常每小时处理约 60 条，有时超过 100 条，而计划扑克的参考目标约为 20 条。你会得到粗略的故事点和一份需要关注的条目清单。代价是讨论少，估算往往没那么准。

## Magic Estimation

Magic Estimation 是大家同时把故事摆到刻度上。Boris Gloger 在 Lowell Lindstrom 的亲和估算思路基础上发展出它。以下步骤出自 Gloger 的书，引自 [borisgloger.com](https://www.borisgloger.com/blog/dynamic-magic-estimation-funktionalitaet-schaetzen-3-0)（德语）。

1. 产品负责人准备好故事并平均分发。
2. 摆出刻度。
3. 全程不说话、不做手势，大家同时把自己手里的故事摆上刻度。
4. 然后每个人移动自己不同意的其他故事，需要时可反复移动。
5. 产品负责人标记来回跳动的故事，这些需要澄清。
6. 没有人再移动时结束。

当整个待办列表有 100 条以上、需要在一次短会里得到初始数字时，它比计划扑克更合适。据 [David Campey 对 Gloger 本人主持场次的记录](https://campey.blogspot.com/2010/09/magic-estimation.html)，Gloger 预告 100 到 200 条只需 10 到 15 分钟。代价是过程中没有人做任何解释。

## T 恤尺码

用 [T 恤尺码](/glossary/t-shirt-sizing)时，团队通过互相比较给条目标上 S、M、L 等（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/estimating-with-tee-shirt-sizes)）。步骤参照 [TeamRetro](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)。

1. 约定一个小的和一个大的参照条目。
2. 给每个条目一个尺码。
3. 讨论大家意见不一的条目。

当团队刚接触相对估算时，它比计划扑克更合适。代价是尺码不能相加，一个人的 XL 不等于另一个人的。团队的办法是给尺码配上数字，比如 M = 5、L = 10，之后再改用数字。尺码也可以作为计划扑克的牌组。

## 宽带德尔菲

宽带德尔菲由主持人组织，经过多轮匿名估算，以小时为单位估任务。Barry Boehm 及其同事在 20 世纪 70 年代初从德尔菲法发展出它。本节依据 Karl Wiegers 的三篇文章：[参与者](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-1/)、[轮次](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-2/)和[结果](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-3/)。

1. 主持人、项目经理和另外两到四名估算者开启动会。
2. 每名估算者独自列出任务并按小时估算。
3. 估算会上，主持人匿名把数值画在图上，大家在多轮中静默修改自己的估值。
4. 满四轮、约两小时、数值足够接近或没人再改时停止。
5. 合并任务清单，再开一次会复核。

当项目在批准前需要任务分解和区间、且不该让有影响力的人左右数字时，它比计划扑克更合适。你会得到任务清单、假设和小时区间：平均值是计划情形，最小值是最好情形，最大值是最坏情形。它适用于至多几十个任务。代价是多次会议和准备工作。

## 其他常见方法

以下内容依据 [Parabol 的清单](https://www.parabol.co/blog/agile-estimation-techniques/)。

- **三点估算。** 分别给出乐观值（O）、最可能值（M）和悲观值（P）。三角平均为 (O + M + P) / 3，Beta 平均为 (O + 4M + P) / 6。
- **点投票。** 大家在故事上贴圆点，工作量越大点越多。全部投完再公开，否则先出现的点会带偏其他人。
- **分桶法。** 把庞大的待办列表按相近大小分到不同的桶里。
- **#NoEstimates。** 不估大小，用已完成的工作做预测：[为什么还要估算？](/blog/why-still-estimate)

## 什么时候用计划扑克

计划扑克是每人暗中选一张牌，一起亮牌，团队只讨论分歧。[James Grenning 在 2002 年写下了它](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)：大多数故事约一分钟就估完，Grenning 也提醒，没有讨论，估算可能失去意义。

当条目值得仔细讨论时，它是更好的选择（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/affinity-estimation)）。也可以组合使用：先做亲和估算或 Magic Estimation，再对即将开工、有争议、大得意外或重要的条目用计划扑克。

## 来源

访问日期：2026-12-23。

- [James Grenning: Planning Poker (2002)](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mountain Goat Software: Affinity Estimation](https://www.mountaingoatsoftware.com/agile/story-points/affinity-estimation)
- [Mountain Goat Software: Estimating with Tee Shirt Sizes](https://www.mountaingoatsoftware.com/agile/estimating-with-tee-shirt-sizes)
- [TeamRetro: T-shirt sizing](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)
- [borisgloger: Dynamic Magic Estimation (德语)](https://www.borisgloger.com/blog/dynamic-magic-estimation-funktionalitaet-schaetzen-3-0)
- [Parabol: 12 agile estimation techniques](https://www.parabol.co/blog/agile-estimation-techniques/) (阅读日期：2026-12-24)
- [David Campey: Magic Estimation](https://campey.blogspot.com/2010/09/magic-estimation.html)
- [Karl Wiegers: Wideband Delphi Team Estimation, Part 1](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-1/)
- [Karl Wiegers: Wideband Delphi Team Estimation, Part 2](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-2/)
- [Karl Wiegers: Wideband Delphi Team Estimation, Part 3](https://www.projecttimes.com/articles/stop-promising-miracles-wideband-delphi-team-estimation-part-3/)
