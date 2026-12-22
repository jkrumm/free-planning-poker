---
title: "团队该用故事点还是小时估算？"
description: "待办列表用故事点估大小，固定日期和计费工作用小时报价，绝不按固定比例换算。原因与替代做法。"
published: 2026-12-09
figure: result
updated: 2026-12-22
questions:
  - question: "故事点能换算成小时吗？"
    answer: "不能按固定比例换算。Mountain Goat Software 称把一个点等同于固定小时数是个坏主意，因为估算又取决于谁来做。要得出日期，用剩余点数除以团队每个冲刺完成的点数。"
  - question: "Scrum 要求用故事点吗？"
    answer: "不要求。2020 年的 Scrum 指南没有提到它们，只说将要做工作的开发者负责估大小，单位由团队决定。"
  - question: "两个团队能比较速率吗？"
    answer: "不能。每个团队校准自己的刻度，一个团队的 5 并不是另一个团队的 5。速率只说明本团队的情况。"
  - question: "房间能用小时估算吗？"
    answer: "可以。用团队的小时值设置自定义牌组。每张牌是一个数字，或带数值的短名称，例如 1d=8。"
---

团队该用[故事点](/glossary/story-points)还是小时估算？待办和[冲刺规划](/glossary/sprint-planning)用故事点；牵涉钱或日期时用小时：计费、固定报价、发布。两者别按固定比例换算。

## 区别

| | 故事点 | 小时 |
|-|-|-|
| 问题 | 和那个相比，这个有多大？ | 这个要花多久？ |
| 取决于 | 团队共享的刻度 | 干活的人 |
| 会议和打断 | 随时间体现在[速率](/glossary/velocity)里 | 常被漏掉 |
| 适合 | 冲刺规划和待办排序 | 固定期限、预算、计费工作 |

本表依照 [Atlassian 的比较](https://www.atlassian.com/agile/project-management/estimation)。

## 故事点衡量工作量，不是时钟

Mountain Goat Software 定义故事点为实现一个条目的总工作量单位，含工作量、复杂度、风险（[Mountain Goat Software](https://www.mountaingoatsoftware.com/blog/what-are-story-points)）。

点数并非与时间无关：同一页面说工作量关乎花多久。但它不是*固定*小时数，只看比例：2 点是 1 点的两倍，无论谁做。

所以对话才进行得下去：大家争不清小时数，却能一致认为它是那个登录表单的两倍大。

## 为什么换算比例会毁掉它

“一点八小时”看似方便。Mountain Goat Software 称这是错误：快手一点约 2 小时，新人 8，全队 3.2（[Mountain Goat Software](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)）。一旦固定换算，估算又因人而异，点数只是取整的小时。

它还招来经不起的算术：点数乘以比例，写进日期。点与小时是分散值，不是系数。

## Scrum 两者都不要求

[Scrum Guide](https://scrumguides.org/scrum-guide.html) 不提故事点，只说开发者负责估大小，并描述在冲刺规划中把条目拆成一天内的工作项。那是规划方式，不是估算单位的规定。

## 什么时候小时是更好的单位

- **按小时付费。** 客户要的是时间。
- **日期固定。** Atlassian 称预算、合同和定期发布通常要按时间估，层级与逐冲刺估大小不同（[Atlassian](https://www.atlassian.com/agile/project-management/estimation)）。
- **只有一人干活。** 点数用来弥合速度差，一人无需弥合。

如果几乎每个条目都不到一天，就省掉估算，数一数每周完成几个。

## 从点数得出日期

小时诱人，是因为它看起来像日期。点数通过速率也能给出日期，即团队一个冲刺完成的点数。

还剩 120 点，近三个冲刺完成 28、34、31，平均 31，约四个冲刺。诚实的答案是范围：最好 3.5，最差 4.3，即“四到五个”。会议和打断已含在速率里。

这只适用于刻度稳定的团队。换了人或参照故事，先重新测速率再报日期。

## 值得听一听的反对意见

Ron Jeffries 写道故事点可能是他发明的，若是，他很抱歉。XP 团队先按时间估，后用约三天实际时间的“理想天”，再叫作点。他痛惜滥用：预测完工很弱，按速率比团队有害。他建议丢掉没价值的估算（[Ron Jeffries](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)）。

以此检验：能举出因点数改变的决定就保留，否则单位不是问题所在。

## 让团队从小时转向点数

1. 挑两三个熟悉的已完成故事，小的记 2、大的记 8。
2. 对着它们估，不对着时钟：“比登录表单大吗？”
3. 别发布换算表。
4. 速率稳定后再承诺。
5. 合同、计费、发布仍用小时。

## 在 Free Planning Poker 中

房间默认斐波那契，另有修正斐波那契、T 恤尺码和 2 的幂。用小时就设自定义牌组，如 `1 2 4 8 16 24 40`，最多 20 张，每张为数字或带数值的短名。

两票距离按牌组位置而非数值衡量，所以小时、点数、尺码的共识规则相同。

总结列出各议题最终值，可复制为 Markdown 或导出 CSV。

## 来源

读取日期：2026-12-09。

- [Atlassian: Estimation and story points](https://www.atlassian.com/agile/project-management/estimation)
- [Mountain Goat Software: What are story points?](https://www.mountaingoatsoftware.com/blog/what-are-story-points)
- [Mountain Goat Software: Don't equate story points to hours](https://www.mountaingoatsoftware.com/blog/dont-equate-story-points-to-hours)
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html)
- [Ron Jeffries: Story points revisited](https://ronjeffries.com/articles/019-01ff/story-points/Index.html)
