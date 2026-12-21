---
title: "Free Planning Poker 与 Parabol 对比"
description: "Parabol 是会议套件，支持 Jira、GitHub、GitLab 同步，2 个团队内免费。Free Planning Poker 只要一个房间，无需账号。事实附日期和链接。"
published: 2026-11-22
updated: 2026-12-21
checked: 2026-12-21
verdict: "想要快速估点、零配置、什么都不用数，就选 Free Planning Poker；如果估点必须流入 Jira、GitHub 或 GitLab，或者团队想在同一个工具里做回顾会，就选 Parabol。"
tool:
  name: "Parabol"
  url: "https://www.parabol.co/"
  origins:
    - "https://www.parabol.co/"
    - "https://raw.githubusercontent.com/ParabolInc/"
facts:
  - topic: "免费版限制"
    claim: "Starter：“Free, for up to 2 teams”“Up to 10 Meetings per Month”“Unlimited Users”“30 Days of Meeting History”。"
    source: "https://www.parabol.co/pricing/"
    read: 2026-12-11
    ahead: us
    column: rounds
    ours: "房间、场次和轮数都不设上限，房间保留天数也不限。"
  - topic: "付费套餐价格"
    claim: "Team：“$8 per active user per month”。"
    source: "https://www.parabol.co/pricing/"
    read: 2026-12-09
    ahead: us
    ours: "免费。没有付费套餐。"
  - topic: "工具集成"
    claim: "“All features available on the free plan, including integrations.”“Search for stories or issues from Jira, GitHub and GitLab”，以及“Estimates automatically sync back to the backlog tool they were pulled from”：写入 Jira 中你选定的字段，或 GitHub、GitLab 中你选定的评论或标签。"
    source: "https://www.parabol.co/agile/sprint-poker/"
    read: 2026-12-11
    ahead: them
    column: ahead
    ours: "上线时没有工具集成。议题队列接受粘贴的清单或 CSV 导出文件。"
  - topic: "刻度"
    claim: "内置“the Fibonacci sequence, 5 fingers and t-shirt sizes”刻度，都带 Question 牌和 Pass 牌，支持自定义刻度，还有 WSJF 这类多维度格式。"
    source: "https://www.parabol.co/agile/sprint-poker/"
    read: 2026-12-09
    ahead: them
    ours: "斐波那契、修正斐波那契、T 恤尺码、2 的幂和自定义值，“?” 表示弃权。"
  - topic: "场次总结"
    claim: "“An automated summary of your meeting when it's over, including each story, the final estimate for that story, the total story points estimated and the team's velocity”，可分享或导出“as a CSV”。"
    source: "https://www.parabol.co/agile/sprint-poker/"
    read: 2026-12-09
    ahead: even
    ours: "总结列出每个议题的最终值、跨度、轮数和用时，可复制为 Markdown 或导出为 CSV。"
  - topic: "不只是估点"
    claim: "套餐里除了 Sprint Poker，还列出回顾会总结、“Team Health”检查和 AI 会议总结。"
    source: "https://www.parabol.co/pricing/"
    read: 2026-12-09
    ahead: them
    ours: "只做估点。不打算做回顾会看板。"
  - topic: "许可证"
    claim: "“Business Source License 1.1”，它“is not an Open Source license”；每个版本在发布四年后转为“GNU Affero General Public License, Version 3.0”。“Additional Use Grant: None”。"
    source: "https://raw.githubusercontent.com/ParabolInc/parabol/master/LICENSE"
    read: 2026-12-09
    ahead: us
    ours: "AGPL-3.0。"
  - topic: "Parabol 的自述"
    claim: "套餐表在 Security 项下列出“Open Source & Fully Auditable Code”。"
    source: "https://www.parabol.co/pricing/"
    read: 2026-12-09
    ahead: even
    ours: "AGPL-3.0，仓库公开。"
  - topic: "注册"
    claim: "“Try Sprint Poker for Free”和“Get Parabol for Free”按钮都指向创建账号页面。"
    source: "https://www.parabol.co/agile/sprint-poker/"
    read: 2026-12-11
    ahead: us
    column: account
    ours: "根本没有账号。"
  - topic: "广告"
    claim: "2026-12-21 访问其网站和登录页时未见广告。其追踪器（Google Tag Manager、Google Analytics、DoubleClick）按其隐私政策所述，用于在其他网站投放它自己的广告。会议需要账号，未打开。"
    source: "https://www.parabol.co/privacy/"
    read: 2026-12-21
    ahead: even
    column: ads
    ours: "没有广告。"
  - topic: "Cookie 与跟踪"
    claim: "“Do we use 'cookies'? Yes.”“We do allow third-party behavioral tracking.”"
    source: "https://www.parabol.co/privacy/"
    read: 2026-12-11
    ahead: us
    column: cookies
    ours: "我们不设置 Cookie，也没有任何第三方跟踪脚本。"
  - topic: "免费版的玩家人数"
    claim: "“Unlimited Users”。页面统计的是团队用户数，不是一场会议里的人数。"
    source: "https://www.parabol.co/pricing/"
    read: 2026-12-11
    ahead: even
    column: seats
    ours: "每个房间 30 名玩家。"
questions:
  - question: "Parabol Sprint Poker 是免费的吗？"
    answer: "它的 Starter 套餐对最多 2 个团队免费，据 2026-12-09 读取的页面，每月最多 10 次会议，历史保留 30 天。Team 套餐为每活跃用户每月 8 美元。"
  - question: "Parabol 是开源的吗？"
    answer: "它的仓库采用 Business Source License 1.1，许可证文件自己说明这不是开源许可证。每个版本在发布四年后转为 AGPL-3.0。"
---

## Parabol 更强的地方

它是一整套工具。Sprint Poker 在免费版里就能从 Jira、GitHub、GitLab 拉取故事，并把估点写回对应条目。它还能给刻度加第二个维度，让团队为 WSJF 分别评价值和工作量。回顾会和团队健康检查它也做。Free Planning Poker 只做估点，以上功能上线时一个都没有。

## Free Planning Poker 更强的地方

它就是一个房间，别无其他。Parabol 免费版止步于 2 个团队、每月 10 次会议和 30 天历史，再往上是每活跃用户每月 8 美元。在这里没有会被用满的套餐。Parabol 采用 Business Source 1.1，其许可证文件自己说明在各版本四年后转为 AGPL-3.0 之前它不是开源许可证；我们现在就是 AGPL-3.0。用 Free Planning Poker 也不需要创建账号。

## 该选哪个

如果估点必须流入 Jira、GitHub 或 GitLab，或者团队想在同一个工具里做回顾会，就选 Parabol。如果要快速估点、不做配置、什么都不用数，就选 Free Planning Poker。
