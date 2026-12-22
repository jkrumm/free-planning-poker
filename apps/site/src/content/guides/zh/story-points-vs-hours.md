---
title: '故事点和工时的区别：该用哪个？'
description: '待办列表用故事点估大小，固定日期和计费工作用小时，两者不要按固定比例换算。'
published: 2026-12-09
figure: result
updated: 2026-12-22
draft: false
questions:
  - question: "故事点能换算成小时吗？"
    answer: "不能按固定比率换算，否则估算又取决于谁来做。想得到日期，就用剩余点数除以团队每个冲刺完成的点数。"
  - question: "Scrum 要求用故事点吗？"
    answer: "不要求。2020 版 Scrum 指南没有提到故事点。它说由做这项工作的开发者负责估大小，用什么单位由团队决定。"
  - question: "两个团队能比较速率吗？"
    answer: "不能。每个团队校准自己的刻度，一个团队的 5 不等于另一个团队的 5。一个团队的速率只能说明这个团队。"
  - question: "房间里能按小时估算吗？"
    answer: "可以。用团队的小时值设置一个自定义牌组。每张牌是一个数字，或带数字的简称，例如 1d=8。"
---

用[故事点](/glossary/story-points)还是小时？待办列表用故事点估大小。一个人本周就能做完的任务用小时；只要牵涉到钱或固定日期，也用小时。绝不按固定比率把一个换算成另一个。

## 区别

| | 故事点 | 小时 |
|-|-|-|
| 问的是 | 这个相对那个有多大？ | 这个要做多久？ |
| 取决于 | 团队共用的刻度 | 做这项工作的人 |
| 打断和插队 | 随时间被吸收进[速率](/glossary/velocity) | 常常漏掉 |
| 适合 | [冲刺规划](/glossary/sprint-planning)和待办排序 | 截止日期、预算、按时计费的工作 |

此表依据 [Atlassian 的对比](https://www.atlassian.com/agile/project-management/estimation)。

## 点数是团队共有的大小

一个故事点代表完成一个待办事项所需的工作量：工作的多少、复杂度和其中的风险（[Mountain Goat Software](https://www.mountaingoatsoftware.com/blog/what-are-story-points)）。工作量终归要花时间，但一个点并不是固定的小时数。只有比例有意义：2 的工作量是 1 的两倍，不管谁来做。

设想两位虚构的开发者给三个故事估大小。较新的那位每个都要花更多小时。

| 故事 | Ana（小时） | Ben（小时） | 团队（点） |
|-|-|-|-|
| 登录表单 | 4 | 10 | 1 |
| 重置密码 | 8 | 20 | 2 |
| 单点登录 | 20 | 50 | 5 |

他们的小时数从不一致，排序却一致：重置密码是登录表单的两倍，单点登录是它的五倍。团队能投票的正是这个排序。

点数并不更准。2022 年的一项实验把 102 名职业开发者随机分组，让他们用点数或工时估算同一批任务。结果点数估得更不准，花的时间也更长（[Jørgensen 和 Escott](https://dl.acm.org/doi/abs/10.1016/j.infsof.2021.106782)）。点数的用处在于团队能一起说出同一个大小。

## 小时属于故事内部

故事估好大小后，接手的人可以把它拆成任务，按小时安排本周的工作。这份计划用来确认故事装得进冲刺。没有人把它加总成故事总时长，也不把它折算成点数。如果任务加起来要两周，这个故事就太大了。

## 固定换算率为什么会坏事

“一个点就是八小时”听起来无害。对手脚快的开发者来说，一个点可能是 2 小时，对新人可能是 8 小时（[Don't equate story points to hours](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)）。固定比率让估算重新取决于谁来做，管理者还会把它乘成一个日期。

## 日期来自你们的历史记录

点数要靠速率变成日期，速率就是团队一个冲刺完成的点数。用剩余点数分别除以最近最快和最慢的冲刺，把两个结果都说出来。举个虚构的例子：还剩 120 点，以往冲刺完成 17 到 23 点，答案就是六到八个冲刺。会议和打断已经算在这个数字里了。

预测依靠的是你们的历史记录，而不是单位。一项针对 55 个项目的研究发现，数故事个数的预测效果与累加点数差不多，两者的不确定性都很大（[Little 和 Verhoef](https://toddlittleweb.com/Papers/Estimates%20or%20NoEstimates%20HICSS%202016-06-15.pdf)）。人员或参照故事一变，就重新测量。

## 什么时候用小时

- **有人按小时付钱。** 按时间计费的客户要的是时间。
- **日期是固定的。** 预算、客户合同和固定的发布日期通常需要按时间估算，这和冲刺里估故事大小是两个层面的事（[Atlassian](https://www.atlassian.com/agile/project-management/estimation)）。
- **只有一个人做。** 点数是为了弥合不同的速度，这里没有什么可弥合的。

如果几乎每个故事都不到一天，就跳过估算，数一数每周完成了多少。Scrum 也不要求用点数：[Scrum 指南](https://scrumguides.org/scrum-guide.html)把单位交给做这项工作的开发者决定。

## 从小时换到点数

1. 挑两三个大家都记得的已完成故事。小的记为 2，大的记为 8。
2. 新故事对照它们来估，而不是对照时钟。
3. 不要公布换算表。公布了就会有人用。
4. 测几个冲刺的速率，再拿它做任何承诺。

Ron Jeffries 可能是故事点的发明者，他建议放弃对团队没有价值的估算（[Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)）。拿这一点来检验：说出一个因为某个点数而改变的决定。说不出来，问题就不在单位上。

## 在房间里

斐波那契是默认牌组。按小时估算的团队可以自定义牌组，例如 `1 2 4 8 16 24 40`，最多 20 张。房间不计算速率，也不换算单位。总结列出每个议题及其最终值，可复制为 Markdown 或导出 CSV。

## 来源

访问日期：2026-12-22。

- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [Mountain Goat Software: Don't equate story points to hours](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)
- [Jørgensen and Escott: Relative estimates of software development effort (2022)](https://dl.acm.org/doi/abs/10.1016/j.infsof.2021.106782)
- [Little and Verhoef: To estimate or #NoEstimates (HICSS 2016)](https://toddlittleweb.com/Papers/Estimates%20or%20NoEstimates%20HICSS%202016-06-15.pdf)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
