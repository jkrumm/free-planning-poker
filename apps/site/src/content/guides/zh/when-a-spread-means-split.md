---
title: "规划扑克跨度多大时该拆分故事？"
description: "跨度大是信息而非失败。三个该拆分故事而不是重投的信号，以及 Free Planning Poker 亮牌时显示什么。"
published: 2026-11-22
figure: split
updated: 2026-12-22
questions:
  - question: "房间里的“分歧”指什么？"
    answer: "当牌的距离超过牌组中相邻两张时，这一轮就是分歧。摘要行显示“分歧：3 到 13”，结果卡片点名最低和最高的座位，例如“Anna 投得最低，Ben 最高”。它只描述投票情况。故事该不该拆由团队决定。"
  - question: "重投几轮算太多？"
    answer: "Mountain Goat Software 称通常一到三轮就够。之后仍分歧的团队手里是一个需要澄清、拆分或由产品负责人决定的故事。"
  - question: "应该直接取平均值吗？"
    answer: "不应该。Mountain Goat Software 称取平均很诱人，因为看起来高效，并建议把分歧当作信息。使用数字牌组时，房间在牌桌中央、牌的旁边显示平均值。"
  - question: "牌面不一致时谁先解释？"
    answer: "出最低和最高牌的两个人。房间在结果里点名两人。高估算常指向隐藏的工作或风险，低估算常指向别人没看到的捷径。"
  - question: "如果跨度只是相邻两张牌呢？"
    answer: "房间称之为接近共识。Mountain Goat Software 称团队不需要完全一致，只需够支撑估算要用于的决定。团队随后可在决定中定最终值，或重新投票。"
---

什么时候团队该拆分故事而不是[再投一次](/glossary/re-vote)？当一到三轮后跨度仍未收敛，当出最低和最高牌的人描述的是不同的工作量，或当估算高于团队敢承诺的最大尺寸时，就拆分。澄清故事和请产品负责人决定是摆脱僵局的另外两条路。

## 亮牌时房间显示什么

亮牌后，各张牌在原座位上正面朝上，摘要行说明发生了三种情况中的哪一种：

- **[共识](/glossary/consensus)。** 所有牌相同。这个值立刻成为议题的最终值，房间庆祝。
- **接近共识。** 牌只落在牌组的相邻位置上。
- **分歧。** 牌相距更远。该行显示“分歧：3 到 13”，结果卡片点名最低和最高座位：“Anna 投得最低，Ben 最高”。

距离按牌组位置计算，因此规则对 [T 恤尺码](/glossary/t-shirt-sizing)和数字同样适用。使用数字牌组时，牌桌中央显示平均值。结果卡片统计每张牌的票数，标出最低和最高，并列出各人出了什么。

房间直接给出决定选项。牌桌下方的**决定**列出中位数与平均值之间的至多三张牌，其中最高的一张标为建议值，**其他…**则打开牌组中其余的数字牌。点一下即定下最终值。另一个操作是**重新投票**，它保留议题并清空牌面。最终值出现在议题列表中，可在那里修改。

## 故事太大的三个信号

**两端解释的是不同的工作。** Mountain Goat Software 让团队从最高和最低估算开始，并指出高估算常揭示隐藏的工作、风险或复杂度，低估算同样有用（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)）。如果最高牌的解释是最低牌没有包含的那部分故事，这个故事很可能装了两个。Atlassian 给出同样的建议：让双方都解释，因为出高估算的人可能发现了别人漏掉的复杂度，出低估算的人可能知道捷径（[Atlassian](https://www.atlassian.com/agile/project-management/fibonacci-story-points)）。

**投票不收敛。** Mountain Goat Software 称通常一到三轮就够，超过则说明条目需要澄清、拆分或由产品负责人决定（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)）。在房间里重投很便宜。第三轮后仍无共识的议题就是信号。

**估算超过你的上限。** Scrum 指南把梳理描述为把待办条目拆成更小、更精确的条目，并说将要做工作的开发者负责估大小（[Scrum Guide](https://scrumguides.org/scrum-guide.html)）。设定你自己的上限，然后把超过它的估算当作拆分的理由。

## 决定之后

如果故事拆分了，把更小的故事逐行输入或粘贴进房间作为议题，逐个估算。如果保持完整，就在**决定**中定一个值。别去拿平均值：Mountain Goat Software 称它因为看起来高效而诱人，并建议把分歧当作信息，而不是要消除的问题（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)）。

## 来源

读取日期：2026-12-09。

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
