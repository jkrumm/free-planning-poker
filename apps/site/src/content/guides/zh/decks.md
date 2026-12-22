---
title: "团队该用哪种计划扑克牌组？"
description: "斐波那契、修正斐波那契、T 恤尺码、2 的幂或自定义数值：各牌组适合什么场景，在 Free Planning Poker 里如何对应。"
published: 2026-11-22
figure: result
updated: 2026-12-22
questions:
  - question: "新团队应该从哪种牌组开始？"
    answer: "斐波那契，也是房间的默认牌组。工作需要时再换，比如对待办列表做第一遍粗筛时换成 T 恤尺码。"
  - question: "为什么不用 1 到 13 的所有数字？"
    answer: "因为那样团队会争论对规划无关紧要的小差别。Atlassian 把斐波那契数之间的间隔看作解药：只能在 5 和 8 之间选，让团队盯住大局。"
  - question: "团队能从 T 恤尺码换成数字吗？"
    answer: "可以。房间里每张牌的标签背后都有一个数值，T 恤尺码对应到斐波那契数字，历史和统计可以跨牌组比较。把对应的数值当作粗略区间，即将承诺的故事再用数字投一次。"
  - question: "? 牌是什么意思？"
    answer: "在房间里它表示弃权。第一轮之前和团队约定一个含义：见 ? 牌和休息牌一节。"
  - question: "团队能用自己的数值吗？"
    answer: "能，房间支持自定义数值。清单保持简短，并确保每个人都说得出最小和最大的值代表什么。"
---

你的团队该用哪种牌组估算？在有理由改变之前用[斐波那契](/glossary/fibonacci-sequence)。需要对还没人估过的工作做快速粗筛时用 [T 恤尺码](/glossary/t-shirt-sizing)，即将承诺的故事再换成数字。

## 房间里的牌组

Free Planning Poker 有五类牌组：

| 牌组 | 是什么 |
|-|-|
| 斐波那契 | 默认 |
| 修正斐波那契 | 斐波那契的一个变体 |
| T 恤尺码 | 用尺码代替数字 |
| 2 的幂 | 每个值是前一个的两倍 |
| 自定义 | 团队自己定的值 |

它们都有三个共同点：

- 每个牌组都有一张 `?` 牌和一张休息牌。
- 每张牌的标签背后都有一个数值，T 恤尺码对应到斐波那契数字。团队的历史和统计正是靠这个跨牌组比较。
- 亮牌时两张牌的距离按牌组中的位置计算，而不是按数值。共识和接近共识的规则对 T 恤尺码和数字同样适用。

## 哪种牌组适合哪类工作

**斐波那契。** 数字之间的间隔越来越大，和工作的不确定性一样：1 和 2 差别很小，从 13 跳到 21 就很大。无法出 6 或 7 的团队不会争论这点差别，而是选 5 或 8（[Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)）。每次翻倍会暗示过高的精度：一个大约是 5 两倍工作量的任务，要么略少于两倍（8），要么略多（13），“正好两倍”会精确得误导人（[Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)）。

**修正斐波那契。** Mountain Goat Software 描述的典型牌组是 0、1、2、3、5、8、13、20、40 和 100（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)）。13 之后的值做了取整：出 21 的团队声称的精度，超过了对这么大条目估算实际能有的精度（[Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)）。当大条目也在本场范围内时用它。

**T 恤尺码。** TeamRetro 说得很直白：T 恤尺码用于轮廓和速度，不用于冲刺承诺（[TeamRetro](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)）。工作还处于早期、很粗糙时用它：没人估过的待办列表、路线图、为找出明显过大的条目做的第一遍筛选。先约定一个小参照和一个大参照，否则尺码会漂移。TeamRetro 还指出尺码不能相加（一个 S 加一个 M 不等于 L），所以它给不出[速率](/glossary/velocity)，故事点可以。近期要做的故事用数字重新估。

**2 的幂。** Wikipedia 在斐波那契旁边列出了数值之间比例固定的牌组，比如 1、2、4、8（[Wikipedia](https://en.wikipedia.org/wiki/Planning_poker)）。它们同样有大间隔，而且爬升更陡。同一页面主张斐波那契优于简单翻倍，所以选 2 的幂要有团队说得出的理由。

**自定义数值。** 你给什么值，房间就用什么值。无论选什么，团队对每个值代表什么要有一致理解。Atlassian 建议做个检查：调出团队交付过的最后五个同值故事，讨论它们的工作量是否相近（[Atlassian](https://www.atlassian.com/agile/project-management/estimation)）。

## ? 牌和休息牌

Mountain Goat Software 这样解读这些牌（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)）：

- 问号：“我对它了解得不够，没法估。”
- 一个很大的值或无穷大牌：“它现在太大，估了也没用。”
- 咖啡牌：团队需要休息。

在房间里 `?` 牌表示弃权，每个牌组都有一张休息牌。作为团队决定 `?` 触发什么：常见的答案是向产品负责人提一个澄清问题。

## 来源

读取日期：2026-11-22。

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [TeamRetro: T-shirt sizing](https://www.teamretro.com/guides/agile-estimation-guide/t-shirt-sizing/)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
