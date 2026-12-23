---
title: '敏捷扑克牌组怎么选？'
description: '斐波那契、修正斐波那契、T 恤尺码、2 的幂和自定义牌组各适合什么场景，? 牌是什么意思。'
published: 2026-11-22
figure: result
updated: 2026-12-22
draft: false
questions:
  - question: "新团队应该从哪种牌组开始？"
    answer: "斐波那契，也是房间的默认牌组。工作需要时再换，比如对待办列表做第一遍粗筛时换成 T 恤尺码。"
  - question: "为什么不用 1 到 13 的所有数字？"
    answer: "因为那样团队会争论对规划无关紧要的小差别。Atlassian 认为，解决办法正在于斐波那契数之间的间隔：只能在 5 和 8 之间选，让团队盯住大局。"
  - question: "团队能从 T 恤尺码换成数字吗？"
    answer: "可以。房间里每张牌的标签背后都有一个数值，T 恤尺码对应到斐波那契数字，历史和统计可以跨牌组比较。把对应的数值当作粗略区间，即将承诺的故事再用数字投一次。"
  - question: "? 牌是什么意思？"
    answer: "在房间里它表示弃权。第一轮之前和团队约定一个含义：见 ? 牌和休息牌一节。"
  - question: "团队能用自己的数值吗？"
    answer: "能，房间支持自定义数值。清单保持简短，并确保每个人都说得出最小和最大的值代表什么。"
---

你的团队该用哪种牌组估算？在有理由改变之前，用[斐波那契](/glossary/fibonacci-sequence)。要快速粗筛还没人估过的工作时，用 [T 恤尺码](/glossary/t-shirt-sizing)；即将承诺的故事，再换成数字。

## 房间里的牌组

| 牌组 | 是什么 |
|-|-|
| 斐波那契 | 默认牌组 |
| 修正斐波那契 | 斐波那契的一个变体 |
| T 恤尺码 | 用尺码代替数字 |
| 2 的幂 | 每个值是前一个的两倍 |
| 自定义 | 团队自己定的值 |

每个牌组都有一张 `?` 牌和一张休息牌。每张牌还带一个数值，T 恤尺码对应到斐波那契数字，因此历史记录可以跨牌组比较。亮牌时，两张牌的距离按它们在牌组中的位置计算，所以尺码和数字用同一套共识规则。

大家围坐一桌？[打印扑克牌](/guides/printable-cards)。

## 哪种牌组适合哪类工作

**斐波那契。** 不确定性越大，间隔越大：1 和 2 很接近，13 和 21 相差很远。没有 6 和 7，就没人为这点差别争论（[Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)）。单纯翻倍则会暗示过高的精度（[Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)）。

**修正斐波那契。** 典型的一套是 0、1、2、3、5、8、13、20、40 和 100（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)）。13 以上的值取了整，因为大故事没法估得那么精确（[Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)）。会上要估大故事时用它。

**T 恤尺码。** 它适合快速勾勒大致规模，不适合用来做冲刺承诺（[TeamRetro](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)）。还没人估过的待办列表、路线图，或者为找出明显过大的故事做第一遍筛选时，可以用它。先约定一个小参照和一个大参照。尺码不能相加，想要[速率](/glossary/velocity)的话，近期要做的故事得用数字重新估。

**2 的幂。** Wikipedia 在斐波那契旁边还列出了 1、2、4、8 这样的牌组（[Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)）。它爬升得更快。要选它，团队得说得出理由。

**自定义数值。** 每个人对每个值代表什么要有一致的理解。检验办法是：调出最近交付的五个同值故事，讨论它们的工作量是否相近（[Atlassian](https://www.atlassian.com/agile/project-management/estimation)）。

## ? 牌和休息牌

`?` 牌的意思是“我对它了解得不够，没法估”。在房间里它表示弃权。咖啡牌表示团队需要休息。第一轮之前先约定 `?` 会触发什么：常见的做法是向产品负责人提一个澄清问题。很大的值则表示故事太大，估不了，应当拆分（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)）。

下一场会议选定一种牌组，一直用到某个真实的故事套不进去为止。

## 来源

访问日期：2026-12-22。

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [TeamRetro: T-shirt sizing](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)