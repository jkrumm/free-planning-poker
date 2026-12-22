---
title: "计划扑克跨度多大时该拆分故事？"
description: "跨度大是信息而非失败。三个该拆分故事而不是重投的信号，以及 Free Planning Poker 亮牌时显示什么。"
published: 2026-11-22
figure: split
updated: 2026-12-22
draft: false
questions:
  - question: "房间说的“分歧”是什么意思？"
    answer: "分歧回合是指牌面之间的距离超过牌组中相邻两张牌。此时结果行显示“分歧：3 到 13”，结果卡片点出投得最低和最高的座位，例如“Anna 投得最低，Ben 投得最高”。这描述的是投票。是否拆分故事由团队决定。"
  - question: "重投几次算太多？"
    answer: "两端的人发言之后再投一次通常就够了。第三次之后仍有分歧，说明这个故事需要澄清、拆分，或由产品负责人决定。"
  - question: "应该按平均值决定吗？"
    answer: "不应该。平均值看起来高效，却掩盖了分歧，而分歧是关于故事的信息。使用数字牌组时，房间在牌桌中央、牌的旁边显示平均值。"
  - question: "牌面不同时谁先解释？"
    answer: "出最低牌和最高牌的两个人。房间在结果里点出两人。高估往往指向隐藏的工作或风险，低估则指向别人没看到的捷径。"
  - question: "如果跨度只有两张相邻的牌呢？"
    answer: "房间称之为接近共识。团队需要的是足以支撑估算所要做的决定的一致，而不是完全相同的牌。在“决定”里选一个最终值，或重新投票。"
---

什么时候团队该拆分故事而不是重新投票？当投得最低和最高的人描述的工作量不同、[第二次投票](/glossary/re-vote)后仍有分歧，或估算超过团队承诺的最大尺寸时，就拆分。

## 亮牌时房间显示什么

翻牌后，一行结果会说明发生了三种情况中的哪一种：

- **[共识](/glossary/consensus)。** 所有牌都一样，这个值成为议题的最终值。
- **接近共识。** 牌落在牌组的相邻位置上。
- **分歧。** 牌相距更远。结果行显示“分歧：3 到 13”，结果卡片点出两端：“Anna 投得最低，Ben 投得最高。”

距离按牌组中的位置计算，所以 [T 恤尺码](/glossary/t-shirt-sizing)同样适用。分歧描述的是投票，不是故事：要不要切分由团队决定。牌桌下方的**决定**提供介于中位数和平均值之间的最多三张牌，一次点击即可定值。**重新投票**保留议题并清掉牌。

## 故事太大的三个信号

**两端描述的是不同的工作。** 请两人解释。高牌常常揭示隐藏的工作或风险，低牌揭示捷径（[Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)）。如果投得最高的人的解释里有投得最低的人没算进去的部分，这个故事很可能包含两件事。

**投票无法收敛。** 在房间里重投一次成本很低，第三次很少再带来什么。仍有分歧的故事需要澄清、拆分，或由产品负责人决定（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)）。

**估算超过了你们的上限。** 梳理就是把待办项拆成更小、更精确的部分，规模由实际做工作的开发者负责评估（[Scrum Guide](https://scrumguides.org/scrum-guide.html)）。设一个上限，超过的就拆。这么大的故事很少能作为一整块放进一个冲刺。

## 决定之后

如果故事被拆分，把更小的故事作为议题粘贴进房间，每行一个，逐个估算。如果保持整体，就在**决定**里定一个值。不要去拿平均值：它看起来高效，却掩盖了分歧，而分歧是信息（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)）。

一个澄清问题或一个产品决策也能结束卡住的回合，所以先去争取这些。拆分适用于故事里装了两件事的情况。如果两半都说不出名字，说明团队了解得还不够：写下缺什么，进入下一个故事。

## 来源

阅读日期：2026-12-22。

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
