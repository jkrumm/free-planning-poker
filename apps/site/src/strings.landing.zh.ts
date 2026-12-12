// The landing page in Simplified Chinese: every word of src/components/landing/page.astro and of its header and footer, in the
// terms of docs/v9/glossary-i18n.md. A draft until a speaker has read it (data/landing-languages.ts). The facts are
// the English page's (strings.landing.en.ts); change them together.
import type { ChromeStrings } from './strings.en.ts'
import type { LandingWords } from './strings.landing.en.ts'

export const chromeZh: ChromeStrings = {
  homeTitle: 'Free Planning Poker 在线 | 无需注册',
  navLabel: '主导航',
  footerLabel: '页脚',
  draftLine: '草稿：本页面尚未发布。',
  menuLabel: '菜单',
  theme: {
    group: '配色方案',
    options: {
      light: '浅色',
      dark: '深色',
      auto: '跟随系统',
    },
  },
  start: {
    text: '开始估算',
    href: '/room/new',
  },
  pages: {
    guide: {
      text: '指南',
      href: '/guide',
    },
    docs: {
      text: '文档',
      href: '/docs',
    },
    statistics: {
      text: '数据统计',
      href: '/analytics',
    },
    roadmap: {
      text: '路线图',
      href: '/roadmap',
    },
    selfHosting: {
      text: '自行部署',
      href: '/self-hosting',
    },
    contact: {
      text: '联系方式',
      href: '/contact',
    },
    about: {
      text: '关于',
      href: '/about',
    },
    privacy: {
      text: '隐私政策',
      href: '/privacy',
    },
    imprint: {
      text: '法律声明',
      href: '/imprint',
    },
  },
  repository: {
    text: 'GitHub',
    href: 'https://github.com/jkrumm/free-planning-poker',
  },
  donation: {
    text: '捐赠',
  },
  footerColumns: {
    product: '产品',
    project: '项目',
    legal: '法律信息',
  },
  blog: {
    text: '博客',
    href: '/blog',
  },
  releases: {
    text: '发布版本',
    href: 'https://github.com/jkrumm/free-planning-poker/releases',
  },
  license: {
    text: 'AGPLv3',
    href: '/imprint#license',
  },
  credit: '由 Johannes Krumm 创建',
  backToTop: '返回顶部',
  vs: {
    indexTitle: '产品对比',
    href: '/vs',
  },
}

export const landingZh: LandingWords = {
  description:
    '面向敏捷团队的免费规划扑克：开房间、发链接、暗中投票、一起亮牌。无需账号，轮数不限，开源。',
  hero: {
    // Two sentences, so a wide page breaks the headline between them.
    title: '免费规划扑克。',
    claim: '无需账号，轮数不限。',
    friction:
      '为远程梳理会而生：无需注册，没有广告，没有 Cookie 弹窗，亮牌之前没有任何一张牌到达浏览器。',
  },
  // The row under the table. The figures are src/data/v1-figures.ts, filled in with their day.
  facts: {
    users: '人用第 1 版做过规划',
    estimations: '次估算来自第 1 版',
    release: '最新版本，{day}',
    licence: '开源许可证',
    read: '读取于 {day}',
  },
  game: {
    topicOf: '第 {no} 个议题，共 {count} 个',
    pick: '选一张牌，玩完这一轮。',
    agreed: '这就是完整的一轮。',
    agreedNext: '你的团队在任何浏览器里都能用这张牌桌。',
    near: '几乎达成一致。',
    nearNext: '选定一张牌，或者重新投票。',
    split: '还没有达成一致。',
    splitNext: '先由出最低牌和最高牌的人说明理由，然后大家重新投票。',
    noEstimate: '这一轮没有估算。',
    talkNext: '讨论之后重新投票。',
    start: { text: '开一张真正的牌桌', href: chromeZh.start.href },
    skip: '跳过这一轮：开一张真正的牌桌',
    sound: '声音',
  },
  play: { first: '播放这一轮', again: '再播放一次' },
  languages: '语言',
  start: {
    text: '开始估算',
    href: '/room/new',
  },
  join: {
    heading: '收到邀请？加入房间',
    label: '链接、房间号或名称',
    hint: '粘贴邀请链接，或输入六位房间号或房间名。',
    submit: '加入房间',
    invalid: '这不是房间链接、号码或名称，请检查后重试。',
  },
  back: {
    heading: '返回 …',
    all: '你在此设备上打开过的房间',
    href: '/room',
  },
  features: {
    table: {
      title: '亮牌之前，谁也看不到别人的投票。',
      text: '连你的浏览器也看不到。服务器扣住别人的牌，亮牌前发给你的任何消息里都没有它们。',
      proof: {
        before: '亮牌前：投票消息只写座位，从不写牌',
        more: '另有 {count} 条，每票一条',
        after: '亮牌时：所有牌一次送达',
        check:
          '自己验证：打开一个房间，用无痕窗口以第二个人的身份加入，在其中一个打开开发者工具，在“网络”中选择 /api/ws/… 连接，看另一个人投票时收到什么。',
        window: '网络：/api/ws',
        captured: '由这个脚本从本地房间抓取',
      },
    },
    result: {
      title: '你最先读到的是跨度。',
      text: '结果在牌桌旁呈现：票如何分布、相差多远、谁投了什么。',
      points: ['以柱状图呈现的跨度', '每张牌，以及谁出的牌', '平均值和最终决定的值'],
    },
    phone: {
      title: '你的牌就在拇指下方。',
      text: '在手机上，牌桌竖着排，你的手牌在底部。',
      points: ['大小刚好适合拇指的牌', '其他人留在侧边栏', '亮牌和重投，伸手可及'],
    },
  },
  open: {
    heading: '全部开源。',
    text: '房间、服务器和本页面都以 AGPLv3 公开：可以阅读代码、自行部署，或加以修改。',
    links: [
      { term: '许可证', text: 'AGPLv3', href: '/imprint#license' },
      {
        term: '源代码',
        text: 'github.com/jkrumm/free-planning-poker',
        href: 'https://github.com/jkrumm/free-planning-poker',
      },
      { term: '自行部署', text: '一个 compose 文件', href: '/self-hosting' },
    ],
    kept: {
      heading: '房间保留什么',
      items: [
        '进行过的各轮：按座位编号记下每张牌、跨度和最终值。',
        '名称、设置和议题。',
        '姓名和未亮的票，最后一次事件后保留六小时。',
      ],
    },
    never: {
      heading: '从不存储什么',
      items: [
        '账号、电子邮件地址或密码。',
        '历史记录里的姓名：历史只按座位编号。',
        'Cookie、广告或第三方追踪器。',
      ],
    },
    privacy: { text: '详见隐私政策', href: '/privacy' },
  },
  compare: {
    heading: '免费版的限制在哪里。',
    caption: '免费版对比',
    columns: {
      tool: '工具',
      account: '账号',
      rounds: '轮数',
      ads: '广告',
      cookies: 'Cookie',
      seats: '每房间人数',
      ahead: '强于我们之处',
    },
    ours: {
      account: '不需要',
      rounds: '不限',
      ads: '无',
      cookies: '我们不设置',
      seats: '30 名玩家',
    },
    tools: {
      kollabe: {
        account: '加入无需账号',
        rounds: '每月 4 次会议',
        ads: '无广告',
        cookies: '有，Microsoft Clarity',
        seats: '10',
        ahead: 'Jira、GitHub、Azure DevOps、Linear',
      },
      parabol: {
        account: '开始需注册',
        rounds: '每月 10 次会议',
        ads: '未说明',
        cookies: '有，第三方跟踪',
        seats: '未说明每房间人数',
        ahead: 'Jira、GitHub、GitLab',
      },
      planitpoker: {
        account: '可选',
        rounds: '不限',
        ads: '未说明',
        cookies: '会话 Cookie',
        seats: '7',
        ahead: '玩家人数无上限，需 Premium 版',
      },
      'planning-poker-online': {
        account: '不需要',
        rounds: '每局 9 轮',
        ads: '未说明',
        cookies: '有，带提示条',
        seats: '不限',
        ahead: 'Linear、Jira 插件',
      },
      'planningpoker-live': {
        account: '不需要',
        rounds: '每个房间 1 积分',
        ads: '初始积分带广告',
        cookies: '有，Google Analytics',
        seats: '不限',
        ahead: 'Zoom、Teams、Meet、Webex 应用',
      },
      scrumpokerplay: {
        account: '不需要',
        rounds: '未说明上限',
        ads: '未说明',
        cookies: '每个房间一个 Cookie',
        seats: '50',
        ahead: '团队聊天',
      },
      theplanningpoker: {
        account: '不需要',
        rounds: '不限',
        ads: '未说明',
        cookies: '同意后启用 Google Analytics',
        seats: '30，含观众',
        ahead: '场次结束时颁发称号',
      },
    },
    footnote: '每个单元格链接到其来源页面，读取于 {day}。',
  },
  questionsTitle: '团队常问的问题。',
  questions: [
    {
      question: 'Free Planning Poker 真的免费吗？',
      answer: '是的。所有功能免费，轮数和房间数不限，没有广告，没有付费版，代码开源。',
    },
    {
      question: '需要账号吗？',
      answer: '不需要。打开房间、分享链接，每人输入一个名字即可。',
    },
    {
      question: '团队需要安装什么吗？',
      answer: '不需要。链接在较新的浏览器中打开，用电脑或手机都可以。',
    },
    {
      question: '房间可以设为私密吗？',
      answer: '可以，用密码锁定。邀请链接自带密码；只知道房间号或名称的人需要输入密码。',
    },
    {
      question: '谁能看到投票？',
      answer: '亮牌之前没有人：服务器扣住每一张牌。历史记录按座位号保存牌，从不按名字。',
    },
  ],
  demo: {
    room: '阿尔法团队',
    you: '你',
    game: ['修正欢迎邮件里的错别字', '把冲刺报告导出为 CSV', '用 Google 账号登录'],
    topic: '结账：使用已保存的银行卡支付',
    queue: ['将冲刺报告导出为 CSV', '设置页面的深色模式'],
    topics: {
      result: '按客户编号搜索',
      phone: '新团队的入门邮件',
    },
  },
  band: {
    title: '下一次估算从这里开始',
    text: '一次点击、一个分享链接，无需账号。',
  },
}
