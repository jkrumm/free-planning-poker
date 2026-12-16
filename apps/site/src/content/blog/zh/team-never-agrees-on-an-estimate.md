---
title: "团队估算总也谈不拢怎么办？"
description: "一个卡住的故事很正常，多数故事都卡住则是另一个问题。如何了结前者，如何找出后者的原因。"
published: 2026-12-09
figure: split
updated: 2026-12-16
draft: false
questions:
  - question: "必须就一个数字达成一致吗？"
    answer: "不必。敏捷联盟提醒，把共识当成义务会抹掉大跨度带来的信息。团队需要的是一个能接受、可用于当下决定的值，或先要回答的一个悬而未决的问题。"
  - question: "应该给票数取平均吗？"
    answer: "最好不要。Mountain Goat Software 建议再投一轮，然后问谁能支持某个建议值。如果团队坚持用算术，它推荐中位数而非均值。"
  - question: "谁都不同意的条目怎么处理？"
    answer: "写下悬而未决的问题后搁置、拆分，或请产品负责人决定范围。James Grenning 的论文也允许取低估算。"
  - question: "为什么几乎每个条目都有分歧？"
    answer: "通常因为团队对照的东西不同：没有共享的参照故事、没有共享的完成定义，或条目没准备好就上会。"
---

团队总谈不拢怎么办？先看是一个条目还是多数条目。单个条目：再投一轮、找大家能支持的值，或搁置。多数条目有分歧则很少是投票问题，而是大家对照的东西不同，多投几轮也没用。

## 真的是分歧吗？

5 和 8 不算冲突：相邻两张，挑一个就继续。3 和 13 值得谈，因为两人想的是不同的工作。

回顾会上说“从来谈不拢”时，先数：最近两场里，二投后仍相差超过一张牌的有几个？二十个里两个是工单不清，十二个是模式问题。

## 单个卡住的条目

**让两端解释。** 高牌常藏风险，低牌藏捷径。别劝人改数字，问他们看到了什么。

**点明假设。** 问两句：什么成立它才是 3？什么成立才是 13？Mountain Goat Software 建议的正是这个（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)）。答案通常是有人能核实的事实。

**再投一次。** 这是最后一次。仍不同就提个值，问大家能否支持：顾虑已被听到，数字够做决定。Mountain Goat Software 认为这好过取平均；若非要公式，中位数胜过均值（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/dont-average-during-planning-poker)）。

**或者搁置。** Grenning 原论文认为可推后、拆分或取低值（[Grenning](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)）。带截止日期的别取低值。写明问题再搁置是诚实的，没人信的数字却会进计划。

若 5 和 8 不改变待办排序，就别再讨论。

## 大多数条目都有分歧

找到和你上一场会议最像的那一行。

| 你看到的现象 | 可能原因 | 解法 |
|-|-|-|
| 每个人的数字整体偏高或偏低 | 没有共享的参照故事 | 挑两个已完成条目并固定数值 |
| “完成”对各人含义不同 | 没有共享的完成定义 | 写下来，按它估算 |
| 提问占了大半场会议 | 条目没准备就上会 | 估算前先梳理 |
| 专家们投得各自为政 | 每人只估自己那部分 | 估整个条目，全部工作算在内 |
| 为小时数争论 | 有人按时间想，有人按点数想 | 只选一种单位 |

**参照故事。** 拿个大家记得的小条目记为 2 而不是 1（下面留空间），再拿个明显更大的记为 5 或 8，投票时摆在眼前。Mountain Goat Software 建议从已完成工作挑两三个基线，估算漂移时重看（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/story-point-baselines)）。问题就从“多大？”变成“更像 2 还是 8？”，好答得多。

**完成定义。** 有人算上测试、评审、部署，有人只算代码，各自的数字都没错。Scrum 指南称完成定义是对“完成包含什么”的共识，要求每队必备（[Scrum Guide](https://scrumguides.org/scrum-guide.html)）。写在一屏上，指着它说。

**梳理。** 估算时才发现条目不清就太晚了。同一指南称梳理是拆分和补细节，估大小归开发者。

**整个条目。** 测试的 8 和开发的 2 可能是同一工单。估整个条目，测试也算。

**单位。** 换算成小时就是在争速度，而人速度不同。先定好牌代表大小还是时间。

## 当分歧才是意义所在

首投就全一致，可能是锚定。暗牌让意见先形成，大跨度是信息。敏捷联盟把“把收敛当义务”列为陷阱（[Agile Alliance](https://agilealliance.org/glossary/planning-poker/)）。

研究有限地支持讨论。一个软件项目中，商定值比个人估算均值更不乐观、更准（[Moløkken-Østvold, Haugen and Benestad, 2008](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)）。另一研究中学生用它反而更乐观；专家用它优于取平均，结论是偏差随专业能力缩小（[Mahnič and Hovelja, 2012](https://dl.acm.org/doi/10.1016/j.jss.2012.04.005)）。

两者都是特定场景的单项研究。我的解读：讨论者懂这项工作时最有用。对代码库陌生时，投票造不出知识，先花一小时探路再估。

## 检查是否见效

会后列出搁置条目和原因，即梳理议程。

Free Planning Poker 会：

- 标出最低和最高牌及各人所出。
- 用**重新投票**清牌。
- 在统计分析面板显示共识占比和典型跨度。

几场后这两个数不动，就去看工单。

想从头到尾了解这个方法，见[规划扑克指南](/guide)。

## 来源

读取日期：2026-12-09。

- [James Grenning: Planning Poker, or how to avoid analysis paralysis while release planning (2002)](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mountain Goat Software: Don't average during planning poker](https://www.mountaingoatsoftware.com/agile/dont-average-during-planning-poker)
- [Mountain Goat Software: Getting better story point estimates](https://www.mountaingoatsoftware.com/agile/story-points/getting-better-story-point-estimates)
- [Mountain Goat Software: Story point baselines](https://www.mountaingoatsoftware.com/agile/story-points/story-point-baselines)
- [Agile Alliance: Planning poker](https://agilealliance.org/glossary/planning-poker/)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Moløkken-Østvold, Haugen, Benestad: Using planning poker for combining expert estimates in software projects (2008)](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)
- [Mahnič, Hovelja: On using planning poker for estimating user stories (2012)](https://dl.acm.org/doi/10.1016/j.jss.2012.04.005)
