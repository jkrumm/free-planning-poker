---
title: "一轮计划扑克该花多长时间？"
description: "没有标准规定每项多长时间。资料怎么说、一个可试的时间预算、时间花在哪里，以及如何测量自己的轮次。"
published: 2026-12-09
figure: agreement
updated: 2026-12-16
questions:
  - question: "计划扑克有官方时间限制吗？"
    answer: "没有。Scrum 指南给整个冲刺规划设了时间盒，没有给单项估算设时间。计划扑克本身也来自 Scrum 之外。"
  - question: "一个条目该投几轮？"
    answer: "Mountain Goat Software 称通常一到三轮就够。超过这个次数，说明条目需要澄清、拆分或由产品负责人决定。"
  - question: "应该用计时器吗？"
    answer: "用它结束已经不再产出新信息的讨论，而不是催人出牌。计时器打断那个看到风险的人，代价比省下的时间大。"
  - question: "整场会议该多长？"
    answer: "用条目数乘以你们每项的典型分钟数，再给超时的留余量。如果超过一小时，我会约第二场。"
---

一轮计划扑克该花多长时间？没有标准规定。作为起点，按每个条目平均两到三分钟计划，包含它的每一次投票。让大多数条目一轮结束，有分歧的最多三轮，超过五六分钟的条目就搁置。这些是我的建议而非测量结果。下面是资料的说法，以及怎么找出你们的数字。

## 资料怎么说

James Grenning 在 2002 年描述了计划扑克，起因是一场会议里两位资深的人争论不休，其他人都在打瞌睡。他的论文没有设时间限制（[背后的故事](https://wingman-sw.com/articles/planning-poker)）。论文说，团队不再在每个故事上花 10、20 或 30 分钟，大多数估算只用了“一分钟左右”（[Grenning](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)）。

Wikipedia 对这个游戏的描述把沙漏列为可选道具：主持人或产品负责人可以翻转它，时间到了讨论停止，团队重新投票（[Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)）。

Mountain Goat Software 也没给出分钟数。它建议给讨论设时间盒，免得一个条目吃掉整场会议，并称通常一到三轮就够（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)）。

Scrum 指南把一个月冲刺的冲刺规划时间盒定为最多八小时，并说冲刺越短，这个事件通常越短。它没有说单项估算该多长（[Scrum Guide](https://scrumguides.org/scrum-guide.html)）。对于梳理，Atlassian 称大多数团队走一遍流程约需 30 分钟，在每次冲刺规划之前开会（[Atlassian](https://www.atlassian.com/agile/scrum/backlog-refinement)）。

## 时间花在哪里

投票是便宜的部分：理解了条目后选牌只要几秒。时间花在别处，每一处都有各自的解法。

- **第一次读条目。** 如果一半人在会上才打开工单，头几分钟是在阅读，不是估算。提前一天发清单。
- **产品负责人答不上的问题。** 再多讨论也代替不了缺失的答案。记下问题，跳过这个条目，之后再拿回来。
- **设计解决方案。** “我们可以用队列”是设计会议的开场。有一部分是必要的，因为估算取决于做法。方案列出并估过大小后就停。选哪个可以等动手的人决定。
- **太大的条目。** 牌面分散，每一轮又冒出工作的另一部分。这要求拆分，而不是更长的讨论。

## 一个可以试试的预算

单个条目的起点：

| 步骤 | 时间 |
|-|-|
| 产品负责人介绍条目 | 1 分钟 |
| 提问，然后每人选牌 | 1 分钟 |
| 亮牌；牌接近就定值并继续 | 30 秒 |
| 若不一致：最低和最高解释，重新投票 | 2 分钟 |

简单条目约两分半钟。有争议的到第二次投票约四分半，第三次投票就到六分钟左右。然后停：写下悬而未决的问题，搁置条目，进入下一个。

整场会议用乘法。十二个条目每个三分钟是 36 分钟，所以订 45 分钟，给超时的留空间。40 个条目就订两场，而不是一个漫长的下午。开过两场自己的会议后，把这些数字全改掉。

## 计时器是干什么用的

计时器只帮一件事：讨论已经产不出新东西。它让任何人都能不失礼地结束讨论。

它对投票本身是个糟糕的工具：需要更久才能决定的人，可能看到了什么。讨论中，低估算可能揭示一条捷径，高估算可能揭示一个隐藏风险。花几分钟在上面，能避免一个糟糕的估算或冲刺里的意外（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)）。

时钟走动时一个有用的检验：决定会改变吗？如果不论它是 5 还是 8，产品负责人的排序都一样，团队就不必非定下哪个。同一篇文章问的正是这个。若 5 和 8 不改变待办排序，就别再讨论。

在 Free Planning Poker 里，轮次计时器是可选的：关闭、30、60 或 120 秒，对整个房间设置，从下一轮生效。时间到了，除非开启了自动亮牌，否则什么也不发生。开启时会启动一个短暂的亮牌倒计时，任何人都能取消。

投得慢不需计时器：有人投票 20 秒后，房间点名缺谁，可戳一下。

## 测量你们自己的

你不用长期靠猜。房间的统计分析面板显示从一轮开始到亮牌的用时中位数，基于房间玩过的轮次。那是到亮牌为止的时间，不是每个条目的全部时间，之后的讨论要另算。场次总结列出每个议题的轮数和用时，可复制为 Markdown 或导出为 CSV。

开过两三场后看一看，问两个问题：

- **哪些条目用了最多轮？** 重读它们的描述。如果不清楚，先改工单写法，再缩短别的。
- **中位数在慢慢上升吗？** 新成员、陌生的代码或更大的条目都会造成。先弄清是哪一个，再加规则。

目标不是轮次短，而是团队信得过的估算。当天最长的条目若暴露了最大风险，就花得值。

想从头到尾了解这个方法，见[计划扑克指南](/guide)。

## 来源

读取日期：2026-12-09。

- [James Grenning: Planning Poker, or how to avoid analysis paralysis while release planning (2002)](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Wingman Software: Planning Poker](https://wingman-sw.com/articles/planning-poker)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Mountain Goat Software: Getting better story point estimates](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)
- [Atlassian: Backlog refinement](https://www.atlassian.com/agile/scrum/backlog-refinement)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
