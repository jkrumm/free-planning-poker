---
title: "团队该用哪种计划扑克牌组？"
description: "斐波那契、修正斐波那契、T 恤尺码、2 的幂或自定义数值：各牌组适合什么场景，在 Free Planning Poker 里如何对应。"
published: 2026-11-22
figure: result
updated: 2026-12-22
draft: false
questions:
  - question: "新团队应该从哪种牌组开始？"
    answer: "从斐波那契开始，它是房间的默认牌组。当工作需要时再换，例如第一次粗略过一遍待办列表时换成 T 恤尺码。"
  - question: "为什么不用 1 到 13 的所有数字？"
    answer: "因为团队会为对规划无关紧要的小差别争论。Atlassian 把斐波那契数之间的间隔称为解决办法：只能在 5 和 8 之间选，团队就能着眼大局。"
  - question: "团队能从 T 恤尺码换到数字吗？"
    answer: "可以。房间里每张牌的标签背后都有一个数字，T 恤尺码对应斐波那契数，所以历史记录和统计可以跨牌组比较。把对应的数字当作大致区间，马上要承诺的故事再用数字投一次。"
  - question: "? 牌是什么意思？"
    answer: "在房间里它表示弃权。第一轮之前先在团队里约定一个含义：见 ? 牌和休息牌一节。"
  - question: "团队可以用自己的数值吗？"
    answer: "可以，房间支持自定义数值。列表保持简短，并确保每个人都说得出最小值和最大值代表什么。"
---

你的团队该用哪种牌组来估算？在有理由更换之前，用[斐波那契](/glossary/fibonacci-sequence)。对还没人评估过规模的工作做粗略梳理时用 [T 恤尺码](/glossary/t-shirt-sizing)，马上要承诺的故事再换成数字。

## 房间里的牌组

| 牌组 | 说明 |
|-|-|
| 斐波那契 | 默认牌组 |
| 修正斐波那契 | 斐波那契的变体 |
| T 恤尺码 | 用尺码代替数字 |
| 2 的幂 | 每个值是前一个的两倍 |
| 自定义 | 团队自己设定的数值 |

每个牌组都有一张 `?` 牌和一张休息牌。每张牌背后还带一个数字，T 恤尺码对应斐波那契数，所以历史记录可以跨牌组比较。亮牌时，两张牌之间的距离按牌组中的位置计算，因此尺码和数字的共识判定方式完全一样。

## 哪种牌组适合哪类工作

**斐波那契。** 间隔随不确定性一起变大：1 和 2 很接近，13 和 21 相差很远。没有 6 和 7，就没人为那点差别争论（[Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)）。单纯翻倍则暗示了过高的精度（[Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)）。

**修正斐波那契。** 常见版本是 0、1、2、3、5、8、13、20、40 和 100（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)）。超过 13 的值做了取整，因为大故事无法估得那么精确（[Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)）。当会议里有大故事时用它。

**T 恤尺码。** 它用于看轮廓、求速度，不用于冲刺承诺（[TeamRetro](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)）。适合还没评估规模的待办列表、路线图，或对明显过大的故事做第一轮筛查。先约定一个小参照和一个大参照。尺码不能相加，所以如果你想要[速率](/glossary/velocity)，临近要做的故事要用数字重新估算。

**2 的幂。** Wikipedia 在斐波那契旁还列出 1、2、4、8 这样的牌组（[Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)）。它们涨得更快。有团队说得出的理由时再选它。

**自定义数值。** 每个人对每个值代表什么要有同样的理解。想检验一下，就翻出最近以同一个值交付的五个故事，讨论它们的工作量是否相近（[Atlassian](https://www.atlassian.com/agile/project-management/estimation)）。

## ? 牌和休息牌

`?` 牌表示“我理解得还不够，没法估算”。在房间里它是弃权。咖啡牌表示团队需要休息。第一轮之前决定好 `?` 会触发什么：向产品负责人提一个澄清问题是常见做法。特别大的数值说明故事大到无法估算，那就拆分它（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)）。

为下一次会议选定一个牌组，直到有真实的故事装不进去再换。

## 来源

阅读日期：2026-12-22。

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [TeamRetro: T-shirt sizing](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
