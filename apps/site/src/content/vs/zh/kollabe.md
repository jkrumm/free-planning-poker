---
title: "Free Planning Poker 与 Kollabe 对比"
description: "Kollabe 免费版无需注册，每个房间 10 人、每月 4 次规划扑克会议。Free Planning Poker 这两项都不限。每条事实附日期和链接。"
published: 2026-11-22
updated: 2026-12-16
draft: false
checked: 2026-12-11
verdict: "如果团队最多 30 人、每周都估点、还要保留历史记录，又不想付费，选 Free Planning Poker；如果估点必须回写到 Jira、GitHub、Azure DevOps 或 Linear，并且能接受付费套餐，选 Kollabe。"
tool:
  name: "Kollabe"
  url: "https://kollabe.com/"
  origins:
    - "https://kollabe.com/"
facts:
  - topic: "免费版的玩家人数"
    claim: "免费版对比表写的是“Team Members: Up to 10 participants”，套餐卡片写的是“10 team members per room”。"
    source: "https://kollabe.com/pricing"
    read: 2026-12-11
    ahead: us
    column: seats
    ours: "每个房间 30 名玩家。"
  - topic: "超过这个人数"
    claim: "“Our large team feature allows you to invite up to 500 users in a single room.”页面没有把它和任何套餐挂钩。付费套餐卡片列出的是“Unlimited participants”（Planning Poker Only）和“Unlimited team members”（Premium）。"
    source: "https://kollabe.com/planning-poker"
    read: 2026-12-09
    ahead: them
    ours: "每个房间 30 名玩家，对所有人都一样。"
  - topic: "每月会议次数"
    claim: "免费版：“Planning Poker Meetings: Up to 4 per month”。Premium：“Unlimited meetings”。"
    source: "https://kollabe.com/pricing"
    read: 2026-12-11
    ahead: us
    column: rounds
    ours: "房间数和场次都不设上限。"
  - topic: "投票轮数"
    claim: "免费版和 Premium 都写着“Voting Rounds: Unlimited”。"
    source: "https://kollabe.com/pricing"
    read: 2026-12-09
    ahead: even
    ours: "轮数不设上限。"
  - topic: "注册"
    claim: "免费版按钮写着“Start Free”“No signup required”。“Guests can join without needing to create an account.”"
    source: "https://kollabe.com/planning-poker"
    read: 2026-12-11
    ahead: even
    column: account
    ours: "根本没有账号。"
  - topic: "会议历史"
    claim: "免费版：“Meeting History: 7 days”。Premium：“Unlimited”。"
    source: "https://kollabe.com/pricing"
    read: 2026-12-09
    ahead: us
    ours: "每一轮都随房间一起保存。"
  - topic: "付费套餐价格"
    claim: "“Planning Poker Only”为“$12.00”“per space / month”（“$120.00 Billed Annually”）。Premium 为“$29.00”“per space / month”（“$290.00 Billed Annually”）。"
    source: "https://kollabe.com/pricing"
    read: 2026-12-09
    ahead: us
    ours: "免费。没有付费套餐。"
  - topic: "工具集成"
    claim: "Planning Poker Only 和 Premium 卡片都列出“Jira, GitHub, Azure DevOps & Linear”。"
    source: "https://kollabe.com/pricing"
    read: 2026-12-11
    ahead: them
    column: ahead
    ours: "上线时没有任何工具集成。"
  - topic: "估点回写"
    claim: "“Import your issues from Jira, GitHub, Azure DevOps, or Linear, and have the estimates automatically synced back.”"
    source: "https://kollabe.com/planning-poker"
    read: 2026-12-09
    ahead: them
    ours: "结果需手动复制为 Markdown 或导出 CSV。"
  - topic: "导出与 API"
    claim: "“Data export”列在 Planning Poker Only 上。Premium 列出“MCP server & public API access”。"
    source: "https://kollabe.com/pricing"
    read: 2026-12-09
    ahead: even
    ours: "场次总结可免费复制为 Markdown、导出为 CSV。上线时没有公开 API。"
  - topic: "广告"
    claim: "“Scale seamlessly with your team when you're ready, all without any ads.”这句话没有指明套餐。"
    source: "https://kollabe.com/planning-poker"
    read: 2026-12-11
    ahead: even
    column: ads
    ours: "没有广告。"
  - topic: "Cookie 与跟踪"
    claim: "“We use persistent cookies.”“We partner with Microsoft Clarity and Microsoft Advertising to capture how you use and interact with our website through behavioral metrics, heatmaps, and session replay”。"
    source: "https://kollabe.com/privacy"
    read: 2026-12-11
    ahead: us
    column: cookies
    ours: "我们不设置 Cookie，也没有任何第三方跟踪脚本。"
questions:
  - question: "Kollabe 是免费的吗？"
    answer: "它有无需注册的免费版：据 2026-12-09 读取的页面，每个房间最多 10 名参与者，每月最多 4 次规划扑克会议，会议历史保留 7 天。付费套餐每个 space 每月 12 美元起。"
  - question: "Kollabe 限制投票轮数吗？"
    answer: "2026-12-09 的定价页上没有限制：免费版和 Premium 版的投票轮数都标为无限。"
---

## Kollabe 更强的地方

它接进了你的项目工具。付费套餐能从 Jira、GitHub、Azure DevOps 和 Linear 导入议题并把估点同步回去，Premium 还有公开 API 和 MCP server。这些我们上线时一样也没有。Kollabe 还说单个房间最多可容纳 500 名用户，我们最多 30 人。它的付费套餐列出参与者和团队成员不限，而 500 人那句话没有指明套餐，所以在按大房间规划之前最好先问清楚。

## Free Planning Poker 更强的地方

免费版的空间更大。Kollabe 免费版最多 10 名玩家、每月 4 次规划扑克会议、历史保留 7 天。在这里，一个房间坐 30 人，场次不限，历史记录一直保留。

## 该选哪个

如果估点必须流入 Jira、GitHub、Azure DevOps 或 Linear，而且能接受付费套餐，就选 Kollabe。如果是最多 30 人、每周都估点、要保留历史记录又不想花钱的团队，就选 Free Planning Poker。
