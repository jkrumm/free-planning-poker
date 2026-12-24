---
title: '估算分歧大时，该不该拆分故事？'
description: '该拆分而不是重投的三个信号，以及亮牌后房间显示什么。'
published: 2026-11-22
figure: split
updated: 2026-12-22
draft: false
questions:
  - question: "房间里的“分歧”指什么？"
    answer: "当牌与牌的间隔超出牌组中的相邻位置时，这一轮就是分歧。摘要行显示“分歧：3 到 13”，结果卡片点名最低和最高的座位，例如“Anna 投得最低，Ben 最高”。它只描述投票情况。故事该不该拆由团队决定。"
  - question: "重投几轮算太多？"
    answer: "出最低和最高牌的人说明理由后再投一次，通常就够了。第三次仍有分歧，说明这个故事需要澄清、拆分或由产品负责人决定。"
  - question: "应该直接取平均值吗？"
    answer: "不应该。平均值看起来高效，却掩盖了分歧，而分歧正是关于这个故事的信息。使用数字牌组时，房间在牌桌中央、牌的旁边显示平均值。"
  - question: "牌面不一致时谁先解释？"
    answer: "出最低和最高牌的两个人。房间在结果里点名两人。偏高的估算常指向隐藏的工作或风险，偏低的估算常指向别人没看到的捷径。"
  - question: "如果跨度只是相邻两张牌呢？"
    answer: "房间称之为接近共识。不要求每张牌都一样，只要意见足够接近、能做出这次估算所要支持的决定即可。可以在“决定”处选定最终值，或重新投票。"
---

什么时候团队该拆分故事，而不是再投一次？如果出最低和最高牌的人说的是不同的工作量，[第二次投票](/glossary/re-vote)后仍有分歧，或者估算超过了团队敢承诺的最大规模，就该拆分。

## 亮牌时房间显示什么

亮牌后，摘要行说明发生了三种情况中的哪一种：

- **[共识](/glossary/consensus)。** 所有牌相同，这个值就成为议题的最终值。
- **接近共识。** 牌落在牌组的相邻位置上。
- **分歧。** 牌相距更远。该行显示“分歧：3 到 13”，结果卡片点名两端：“Anna 投得最低，Ben 最高”。

距离按牌组中的位置计算，所以对 [T 恤尺码](/glossary/t-shirt-sizing)同样适用。分歧描述的是投票，不是故事：要不要拆，由团队决定。牌桌下方的**决定**列出中位数与平均值之间的至多三张牌，点一下即定值。**重新投票**保留议题并清空牌面。

## 故事太大的三个信号

**两端描述的是不同的工作。** 请双方都解释。高牌常暴露隐藏的工作或风险，低牌常说明其实有捷径可走（[Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)）。如果最高牌的解释里有一部分是最低牌没算进去的，这个故事很可能装了两件事。

**投票不收敛。** 在房间里重投一次很容易，第三次很少能带来新东西。之后仍有分歧的故事需要澄清、拆分或由产品负责人决定（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)）。

**估算超过你的上限。** 梳理就是把待办事项拆成更小、更精确的条目，由做这项工作的开发者负责估大小（[Scrum Guide](https://scrumguides.org/scrum-guide.html)）。设一个上限，超过的就拆。这么大的故事很少能原样装进一个冲刺。

## 怎么拆

按用户看得见的东西切分，而不是按代码分层。这些模式来自 [Humanizing Work 的拆分指南](https://www.humanizingwork.com/the-humanizing-work-guide-to-splitting-user-stories/)：

- **流程步骤。** 先交付贯穿整个流程的一条细线，再补中间步骤。
- **操作。** 写着“管理”某物的故事，往往包含新建、编辑和删除。
- **规则或数据。** 先做一条规则或一种数据，其余各自成为故事。
- **简单与复杂。** 先做最简单的版本，每个变体单独成故事。
- **技术预研。** 如果没人知道怎么做，先限时调研。指南认为这是最后的手段。

## 决定之后

如果故事拆开了，把更小的故事逐行粘贴进房间作为议题，逐个估算。如果保持完整，就在**决定**里定一个值。别图省事取平均值：它看起来高效，却把分歧藏了起来，而分歧本身就是信息（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)）。

一个澄清问题或一项产品决定也能结束僵局，所以先试这两个办法。拆分适用于一个故事里装着两件事的情况。如果两半都说不出名字，说明团队了解得还不够：写下缺什么，接着看下一个故事。

## 来源

访问日期：2026-12-22。

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Humanizing Work: Guide to splitting user stories](https://www.humanizingwork.com/the-humanizing-work-guide-to-splitting-user-stories/) (阅读日期：2026-12-24)