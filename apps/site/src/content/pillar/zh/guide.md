---
title: '计划扑克怎么玩：完整指南'
heading: "计划扑克：原理与玩法"
description: '计划扑克的步骤、牌组、故事点与估算分歧，远程和大团队怎么做，常见错误有哪些。'
published: 2026-11-22
updated: 2026-12-22
questions:
  - question: "什么是计划扑克？"
    answer: "团队一起估算工作的一种方法。每人暗中选一张牌，所有牌同时亮出，出最低牌和最高牌的人说明理由，然后团队重新投票。"
  - question: "为什么牌按斐波那契数列排？"
    answer: "工作越大，间隔越大，和不确定性一样。没人需要在 6 和 7 之间选。"
  - question: "投票相差很远时怎么办？"
    answer: "请出最低牌和最高牌的人说明理由，再投一次。三轮之后，要么澄清故事，要么拆分它。"
  - question: "故事多大算估不了？"
    answer: "没人说得清做到什么算完成，或者一个冲刺装不下的时候。拆开，估各个部分。"
  - question: "估算需要人人注册账号吗？"
    answer: "在 Free Planning Poker 不需要。开一个房间，把链接发出去就行，也没有 Cookie 提示条。"
---

## 先试一轮

计划扑克，也叫 Scrum Poker，是团队一起估算工作的一种方法。这张牌桌上的故事是“结账：用已保存的银行卡支付”。Mara、Pål 和 Friederike-Charlotte（大家叫她 Friederike）已经出了牌。轮到你选牌了。

<!-- stage:try -->

在我们的房间里，一半的轮次在 {{median}} 秒内就亮牌了。

## 一轮是怎么进行的

还是这个故事，这次七个人全在。

### 一个故事上桌

产品负责人大声读出故事，说明客户为什么需要它。团队一直问到所有人都知道“完成”是什么意思。

### 每个人暗中选牌

参与估算的是这七个人，因为[活由他们来干](https://scrumguides.org/scrum-guide.html)。每人把一张牌扣在桌上，数字只有自己知道。

### 所有牌一起亮

3、5、5、5、8、8 和 13。六个人觉得是普通的工作。Pål 觉得这活要大得多。

### 出最低和最高牌的人说明

Pål 以为团队得自己保存银行卡号。Friederike 知道这是支付服务商做的事。产品负责人确认了。

### 团队再投一次

这次七个人都选 5。有人记下来，接着读下一个故事。

<!-- stage:round -->

一个故事通常[投一到三次](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)就够了。

## 牌为什么要扣着出

设想 Mara 在大家选牌前先说了一句“这是个五”。切到那一轮，看看牌的变化。

Friederike 改投到 5，Pål 降到了 8。团队看上去快达成一致了，却没人问是谁保存银行卡号。

<!-- stage:hidden -->

这种现象叫锚定效应。1974 年有个实验：当着受试者的面转动幸运转盘，再让他们估计联合国成员国里非洲国家占百分之几。[转盘上的数字把答案带偏了](https://stanford.edu/~jlmcc/Presentations/tversky_kahneman_1974.pdf)，尽管它和问题毫无关系。

<!-- stage:wheel -->

在 Free Planning Poker 里，亮牌之前你的牌只在服务器上，别人的浏览器没法提前看到。

## 跨度说明了什么

跨度是最低牌和最高牌之间的距离。常见的有三种情形。

### 很接近

**选一个记下来。** 大家看到的工作量差不多。在两张牌里定一张，接着看下一个故事。

### 一张离群

**让那个人解释。** 他知道别人漏掉的事，或者反过来。然后再投一次。

### 两派

**问问两边各算了什么。** 团队估的是两个不同的故事。弄清到底指哪个，或者拆开。

<!-- stage:shapes -->

平均值会把这些全藏起来。5 和 13 之间取个 8 看起来公平，可[没人知道两边为什么差这么远](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)。

完全一致很少见，团队越大越少。我们统计了房间里的 {{rounds}} 轮投票。

<!-- stage:agreement -->

像上面这样七到九个投票人，全员选中同一张牌的轮次占 {{agree-7}}。

## 用哪副牌

先用斐波那契（{{deck-fibonacci}}），这是我们房间的默认牌组，除非团队已经有一套顺手的刻度。工作越大，数字间隔越大，因为[分清 2 和 3 很容易，分清 20 和 21 很难](https://www.atlassian.com/agile/project-management/estimation)。

<!-- stage:cards -->

### 修正斐波那契

大数取整，适合讨论早期的大想法。

{{deck-modified-fibonacci}}

### 2 的幂

每张牌是前一张的两倍。

{{deck-powers-of-two}}

### T 恤尺码

没有数字。适合给很长的待办列表过第一遍。

{{deck-t-shirt}}

<!-- stage:decks -->

每副牌还有一张 ?，表示“我还不清楚”，以及一张咖啡牌，表示休息。

## 故事点、小时和日期

故事点说的是一个故事相对另一个有多大。它包含[工作量、复杂度和未知的部分](https://www.mountaingoatsoftware.com/blog/what-are-story-points)。做“用已保存的银行卡支付”这个故事，新同事比 Mara 花的时间长，但两人都能说它比登录表单大。

这张表只是起点。请用团队做完过的故事替换每一行。

| 故事点 | 通常意味着什么 |
|-|-|
| 1 | 做过很多次，只改一处 |
| 2 | 例行工作，要多改几处 |
| 3 | 步骤清楚，需要细心一点 |
| 5 | 有一部分怎么做还要摸索 |
| 8 | 一大块，带着实实在在的风险 |
| 13 | 太大或太模糊，应该试着拆开 |
| 21 | 一个冲刺装不下：先拆 |

<!-- stage:points -->

总有人要日期。把剩下的点数加起来，除以团队最近几个冲刺完成的量。最慢和最快的冲刺给出一个区间。

合同和固定的发布日期[仍然需要小时数](https://www.atlassian.com/agile/project-management/estimation)。给每个点固定换算成几小时没有用：[那样故事点就失去了相对比较的意义](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)。

<!-- stage:dates -->

回答时给区间，每个冲刺结束后更新。

## 出问题的时候

估算会上的八句话，听到时该怎么办。

| 你听到什么 | 该怎么办 |
|-|-|
| “这是个五，对吧？” | 先出牌。亮牌之后再报数字。 |
| “干脆取平均吧。” | 听出最低和最高牌的两个人说完，再投一次。 |
| “行吧，那我也出 8。” | 停止投票。记下没解决的问题，先搁置这个故事。 |
| “我完全不知道这是什么。” | 今天先不估。让产品负责人先说清楚。 |
| “就不能是个三吗？” | 做什么由产品负责人定。多大由做的人定。 |
| “那 5 点到底是几小时？” | 举一个做完的、当时估 5 的故事。 |
| “别的团队能做 40 点。” | 每个团队有自己的刻度。和自己最近几个冲刺比。 |
| “每张工单都要有个数字。” | 只估那些有人要拿来做计划的工单，其余跳过。 |

<!-- stage:phrases -->

如果每周都听到同一句话，把它带到回顾会上。

## 第一场估算

五个故事、半小时就够开始了。把这张清单复制进会议邀请。

**会前**

- 挑五个近期可能开工的故事
- 提前一天发给团队
- 先定一个做完的、估 3 的故事
- 开一个房间，发出链接

**每个故事**

- 读出来并回答问题
- 每人选牌，不报数字
- 所有牌一起亮
- 出最低和最高牌的人说明
- 再投一次，记下数字

**卡住的时候**

- 投了三次仍有分歧：搁置这个故事
- 分成两派：拆分故事
- 有人出问号：问产品负责人
- 时间到了：停下，其余的以后再说

<!-- stage:sheet -->

### 远程开会时

保持语音通道畅通：牌能看出有分歧，原因要靠人说。点名问问话少的同事。

### 超过十个人

Scrum Guide 说团队[通常不超过 10 人](https://scrumguides.org/scrum-guide.html)，先想想能不能分成两个团队各自估。否则就让干活的人投票，其他人旁观。一个房间最多可容纳 30 名玩家。

<!-- stage:notes -->

## 背景

### 从哪里来

- **2002：** James Grenning 在美国犹他州 American Fork 参加一场计划会议。两个资深的人在争论，其他人打瞌睡，于是[他发了卡片](https://wingman-sw.com/articles/planning-poker)。[他的论文](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)描述了这个玩法。
- **2005：** Mike Cohn 出版《[Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning)》，其中有一章讲故事点。
- **2008：** 研究者在一个真实的软件项目里测试计划扑克。
- **之后：** Ron Jeffries 写道，[故事点也许是他发明的，现在他很抱歉](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)。

### 有用吗？

在 [2008 年的研究](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)里，一个项目一半的任务用计划扑克估算。团队商定的数字比同一批人各自估值的平均更准。单独估算其他任务的专家，准确度大致相当。

### 资料来源

访问日期：2026-12-22。

- [James Grenning: Planning Poker, how it started](https://wingman-sw.com/articles/planning-poker)
- [James Grenning: Planning Poker, the 2002 paper](https://wingman-sw.com/papers/PlanningPoker-v1.1.pdf)
- [Mike Cohn: Agile Estimating and Planning](https://www.mountaingoatsoftware.com/books/agile-estimating-and-planning)
- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Tversky and Kahneman: Judgment under Uncertainty (1974)](https://stanford.edu/~jlmcc/Presentations/tversky_kahneman_1974.pdf)
- [Moløkken-Østvold, Haugen and Benestad: Using planning poker for combining expert estimates (2008)](https://dl.acm.org/doi/10.1016/j.jss.2008.03.058)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
