---
title: "远程估算会议怎么开？"
description: "事先发送条目、暗中投票、一起亮牌、先听最高和最低、搁置不清楚的。一场远程计划扑克的分步指南。"
published: 2026-12-09
figure: voting
updated: 2026-12-22
questions:
  - question: "还需要视频通话吗？"
    answer: "需要。房间展示牌和结果，不展示对话。估算的理由来自对跨度的讨论，而那需要声音。"
  - question: "大家能在会前投票吗？"
    answer: "不太可靠。房间是为现场会议设计的：断开连接的座位和牌保留两分钟，之后释放。"
  - question: "应该开启自动亮牌吗？"
    answer: "一开始先关着。标签页隐藏超过 30 秒算暂离，不会拖住倒计时，所以正在别处看工单的人可能错过投票。"
  - question: "一场会议该多长？"
    answer: "短一些。Atlassian 称大多数团队做一次待办列表梳理约需 30 分钟。到预订时间就停，剩下的先搁置。"
---

远程[计划扑克](/glossary/planning-poker)会议怎么开？会前发条目，暗中投票、一起亮牌，先听最低和最高，三轮仍不清就搁置。顺序比工具重要。
## 通话之前

**挑选条目。** 选近期要做的，确保产品负责人能答疑。提前一天发清单，免得会上才读工单。

**预订一个短时段。** Atlassian 称大多数团队过一遍[待办列表梳理](/glossary/backlog-refinement)约需 30 分钟（[Atlassian](https://www.atlassian.com/agile/scrum/backlog-refinement)）。到点就停，剩下的搁置。

**设置房间。** 一点即开，无需账号，链接可自动复制。常回来的团队可预订名称，末次访问后保留六个月。房间对持链接或房间号者开放；怕外人撞见就设密码，链接自带密码，只发给团队。

**载入议题。** 每行输入一个议题，粘贴以工单编号开头的多行，或拖入 Jira、Linear、GitHub、Azure DevOps 的 CSV 导出文件。房间最多容纳 200 个待估或估算中的议题。

**指定两人。** 一人主持亮牌，一人记假设。房间没有主人，人人可亮牌定值。

## 开始第一项之前先约定

| 问题 | 一个可行的答案 |
|-|-|
| `?` 牌是什么意思？ | “我还不理解这个条目。”产品负责人解释，然后团队重新投票。 |
| 休息牌是什么意思？ | 团队暂停五分钟。 |
| 这里什么算小故事？ | 一两个大家都记得的已完成条目，用来比较。 |
| 用哪种牌组？ | 斐波那契，即房间默认，除非团队有理由换。 |

## 每个条目

1. 产品负责人介绍一个条目。
2. 团队提问并约定“完成”意味着什么。
3. 每个会做这项工作的人暗中选一张牌。`?` 牌表示弃权。
4. 亮牌。在此之前服务器不会把你的牌发给其他浏览器。
5. 出最低和最高牌的人先说明想法。
6. 定一个值，或重新投票。
7. 三轮后仍无一致，搁置该条目并写下悬而未决的问题。

Mountain Goat Software 描述了同样的循环：一到三轮通常就够，再多说明需澄清、拆分或由产品负责人决定（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)）。不需完全一致，够做决定即可。

讨论时让条目留在屏幕上：轮次栏显示议题，工单放另一窗口。

## 远程时容易出什么问题

一心多用，或有人抢先把大家说向某个数字，远程估算就会失败。Mountain Goat Software 让主持人给沉默的异议留空间（[Mountain Goat Software](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)）。暗牌做了一半，另一半是点名请沉默者发言。

**有人没投票。** 牌桌旁的投票卡片列出还缺谁。只要已有牌出了，20 秒后任何人都可以戳一下。

**有人切走标签页。** 隐藏 30 秒即算暂离、座位变暗，自动亮牌可能不等你那票。要在别处读工单就关掉它；开着就留够取消的时间。

**连接中断。** 座位和牌保留两分钟，之后需重新入座。

**半数在同一办公室。** 混合最难。Martin Fowler 称多数人同处时远程成员很难发挥；远程优先团队没有同地小群体（[Martin Fowler](https://martinfowler.com/articles/remote-or-co-located.html)）。让每人用自己的设备和摄像头，否则办公室定了数，远程者只能旁观。

**多语言团队。** 链接不带语言，各看各的：英语、德语、西班牙语、法语、简体中文或巴西葡萄牙语。后四种在有母语者通读之前标记为测试版。

**有人用手机。** 房间在手机上同样可用。单手拇指就能够到牌。

## 时区

现场会议需要大家都在线的时段。没有的话，按地区各估各的，或在工单上书面评论、下个重叠时段定。都好过一半人在睡觉的会议。

## 通话之后

总结列出各议题最终值、[跨度](/glossary/spread)、轮数和用时，复制为 Markdown 或导出 CSV 后填进项目工具，房间不回写。议题随房间保留。

会议总拖沓，就看统计分析面板的典型跨度和亮牌用时中位数。跨度常大，该查工单写法。

## 来源

读取日期：2026-12-09。

- [Mountain Goat Software: Planning Poker](https://www.mountaingoatsoftware.com/agile/story-points/planning-poker)
- [Atlassian: Backlog refinement](https://www.atlassian.com/agile/scrum/backlog-refinement)
- [Martin Fowler: Remote versus co-located work](https://martinfowler.com/articles/remote-or-co-located.html)
