---
title: "计划扑克完整指南"
heading: "计划扑克：原理与玩法"
description: "计划扑克怎么玩：一轮的步骤、牌组与故事点、跨度意味着什么、远程与大团队，以及要避免的错误。"
published: 2026-11-22
updated: 2026-12-16
verdict: "每人暗中选牌，一起亮牌，差距引出讨论。"
questions:
  - question: "什么是计划扑克？"
    answer: "团队估算工作的一种方法：每人暗中选牌、同时亮牌，讨论最低与最高的差距后再定值。"
  - question: "为什么牌按斐波那契数列排？"
    answer: "间隔随工作规模增大，和不确定性一样。不用争 6 还是 7，只能选 5 或 8。"
  - question: "投票相差很远时怎么办？"
    answer: "请出最低和最高牌的人说明理由再重投。几轮后仍不一致，就澄清或拆分故事。"
  - question: "故事多大算估不了？"
    answer: "没人说得清何为完成，或超过团队一个冲刺能接的最大尺寸时。拆开估。"
  - question: "估算需要人人有账号吗？"
    answer: "在 Free Planning Poker 不需要：开房间、发链接即可。无账号、无注册、无 Cookie 提示条。"
---

每人暗中选牌、同时亮牌、讨论差距，这就是计划扑克。讨论是重点，数字是副产品。

<!-- figure:split -->

它也叫 scrum poker。[Scrum Guide](https://scrumguides.org/scrum-guide.html) 不指定估算方法，只说做工作的开发者负责估大小。

## 计划扑克从哪里来

James Grenning 讲过[来历](https://wingman-sw.com/articles/planning-poker)：2002 年在犹他州 American Fork 的一场 XP 计划会上，两位资深者争论不休，其他人打瞌睡，他便发了记事卡。他 [2002 年 4 月的论文](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)写明玩法：客户读故事，程序员各自写下估算，再一起亮牌。

牌组是 1、2、3、5、7、10 天，外加表示太大的无穷大牌。目的是让全队参与，而非只有嗓门大或资深者。Grenning 称此后多数故事一分钟左右，而非 10 到 30 分钟。

Mike Cohn 2005 年的书 [Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning) 让它广为人知。[Wikipedia](https://en.wikipedia.org/wiki/Planning_poker) 称它是宽带德尔菲法的变体；Grenning 说当时已忘了德尔菲法（如果知道过的话），灵感来自前东家的无声头脑风暴。

## 一轮计划扑克分步走

一人主持，产品负责人带条目并答疑，干活的人估算。

1. **介绍条目。** 是什么、为何重要。
2. **提问。** 澄清假设，约定何为完成。
3. **暗中选牌。**
4. **一起亮牌。**
5. **谈两端。** 最低和最高者先说。
6. **重新投票。**
7. **记录值。** 理解足以做计划就停。

不求完全一致。Mountain Goat Software 的说法是[足以支持决定的一致](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)，指估算要服务的决定。一到三轮通常就够，再多就澄清、拆分或请产品负责人定。

暗牌为防锚定：有人一说“大概 3”，大家就往 3 靠或不再思考。私下选牌让人先有自己的看法。

在 Free Planning Poker 里，亮牌前牌只在服务器上，没人能偷看。

## 牌组与刻度

牌组是可选的一组值。好牌组间隔随工作增大而变宽，因为[分清 2 和 3 容易，分清 20 和 21 只能靠猜](https://www.atlassian.com/agile/project-management/estimation)。

- **斐波那契：** 1、2、3、5、8、13、21。房间默认，通常从它开始。
- **修正斐波那契：** 0、½、1、2、3、5、8、13、20、40、100。高端更圆整，适合含有早期大条目的场次。
- **T 恤尺码：** XS 到 XXL。用于对没人估过的待办列表做第一遍粗筛。
- **2 的幂：** 1、2、4、8、16、32、64。每张是前一张的两倍。
- **自定义：** 团队已经有信得过的刻度时，用自己的值。

每个牌组都有“估不了”的 `?` 牌和休息牌。

为何不用 1 到 21 每个数？刻度越细，争论越细，没人分得清 6 和 7，所以给 [5 或 8](https://www.atlassian.com/agile/project-management/fibonacci-story-points)。为何不只翻倍？“正好两倍”精确过头：约为 5 两倍的任务只能是 [8 或 13](https://en.wikipedia.org/wiki/Planning_poker)。

用法一致比选哪个更重要：换刻度会丢掉预测用的历史。

## 故事点，以及为什么不用小时

故事点衡量[条目间的相对工作量](https://www.mountaingoatsoftware.com/blog/what-are-story-points)，含总量、复杂度和风险。2 约是 1 的两倍，无论谁做。

小时做不到：资深和新人耗时不同、争论不休，却能一致认为它是熟悉的登录表单的两倍大。

点数与时间有关，但不是固定小时数。一旦规定“一点八小时”，估算又取决于谁做，[相对估算的好处就没了](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)。

默认牌组的参照示例如下。请用团队完成过的故事写自己的版本，例子比措辞重要。

| 故事点 | 通常意味着什么 |
|-|-|
| 1 | 团队做过很多次、只改一处 |
| 2 | 常规工作，多改几处 |
| 3 | 步骤清楚，但需要实打实的工作或些许小心 |
| 5 | 怎么实现还有疑问 |
| 8 | 一大块工作，有真实的不确定性或风险 |
| 13 | 大或模糊到值得试着拆分 |
| 21 | 大到无法计划：进冲刺前先拆 |

日期靠速率得出：剩余点数除以每冲刺完成点数，以范围报出。当[钱或固定日期取决于它](https://www.atlassian.com/agile/project-management/estimation)时，比如客户合同或发布，小时仍然有用。

故事点也有批评者。最接近其起源的 Ron Jeffries 写道，他[可能发明了故事点，如今很抱歉](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)（如果确实如此）。他认为它预测完工很弱、比较团队有害，建议丢掉没价值的估算。

## 跨度意味着什么

跨度是最低与最高牌的距离。窄说明大家看到同一件事，宽则不是，这比平均值更有价值。

- **高牌**常指向隐藏工作：数据迁移、测试、安全评审、边界情况。
- **低牌**可能指向捷径：现成组件或更简设计。
- **`?`**：条目没准备好，问产品负责人。

别用平均抹掉。5 和 13 之间定成 8 看似公平，却在弄清分歧来由前就[丢掉了分歧](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)。

在 Free Planning Poker 里，亮牌时，牌在原位正面朝上，中央显示数值牌的平均值。先看结果卡片再看它：各牌票数、最低最高、各人出了什么。一致时牌聚成一摞。

<!-- figure:spread -->

## 远程计划扑克

远程流程相同，只是看不到谁跟丢、分心或干等。

- **提前发条目。**
- **保持语音通话。** 牌只显示分歧，不显示原因。
- **设时间盒，** 到点就停。
- **点名请沉默者发言。** 暗牌护投票，不护发言。

共享房间代替实体牌：发链接，用电脑或手机加入；粘贴议题或导入 Jira、Linear、GitHub、Azure DevOps 的 CSV，结束时复制为 Markdown 或 CSV。链接不带语言，各看各的语言。

## 大团队玩计划扑克

超过十人左右，先问这是否一个团队。[Scrum Guide](https://scrumguides.org/scrum-guide.html) 称 Scrum 团队通常不超过 10 人，过大应拆成几个团队，共享产品目标和待办列表，各估各的。

整组必须一起估算时：

- **干活的人投票，** 其他人无牌也可[参与讨论](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating)。
- **看知识不看票数。** 写过相关代码的人[更值得采信](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating)。
- **指定亮牌人。**
- **只听两端** 再重投。

一个房间最多 30 名玩家，观众在牌桌旁，从不阻止亮牌。

## 计划扑克反模式

- **亮牌前报数字。** 锚定全场，等于明牌。
- **给分歧取平均。** 记下数字，什么也没学到。
- **投到大家放弃。** 累出来的一致不算数，搁置并写下问题。
- **估没准备好的。** 数字让模糊条目像已排好。
- **产品负责人压估算。** 他们决定做什么，不决定多大。
- **点数换算小时。** 只得到多取整一次的小时。
- **按速率比团队。** 这里的 5 不是那里的 5。
- **什么都估。** 只需粗略就用快法；没人据此决定就跳过。

## 它有效吗？

证据有限。2008 年的[一项软件项目研究](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)中一半任务用计划扑克，商定值比个人估算均值没那么乐观，也更准确；单独估其他任务的专家准确度相近。

别指望它是预测机器。该研究还发现计划扑克任务的实际工作量更多（改动更复杂，可能源于讨论中浮现的问题）。

## 来源

读取日期：2026-12-09。

- [James Grenning: Planning Poker, how it started](https://wingman-sw.com/articles/planning-poker)
- [James Grenning: Planning Poker, the 2002 paper](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mike Cohn: Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning)
- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Mountain Goat Software: Why the whole team should participate when estimating](https://www.mountaingoatsoftware.com/agile/why-the-whole-team-should-participate-when-estimating)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Atlassian: Fibonacci story points](https://www.atlassian.com/agile/project-management/fibonacci-story-points)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
- [Moløkken-Østvold, Haugen and Benestad: Using planning poker for combining expert estimates](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)
- [Wikipedia: Planning poker](https://en.wikipedia.org/wiki/Planning_poker)
