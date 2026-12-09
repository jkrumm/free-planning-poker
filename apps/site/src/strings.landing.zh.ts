// The landing page in Simplified Chinese: every word of src/components/landing/page.astro and of its header and footer, in the
// terms of docs/v9/glossary-i18n.md. A draft until a speaker has read it (data/landing-languages.ts). The facts are
// the English page's (strings.landing.en.ts); change them together.
import type { ChromeStrings } from './strings.en.ts'
import type { LandingWords } from './strings.landing.en.ts'

export const chromeZh: ChromeStrings = {
  homeTitle: 'Free Planning Poker | 快速轻松地估算',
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
    '面向敏捷团队的免费规划扑克。先在这个页面上玩一轮，再为你的团队开一个房间：无需账号，轮数不设上限，开源。',
  hero: {
    title: '玩一轮规划扑克',
    description: '三位队友已经入座。选出你的牌：在四张牌同时亮牌之前，没人能看到它。',
  },
  game: {
    topicOf: '第 {no} 个议题，共 {count} 个',
    agreed: '这就是整个游戏。',
    agreedNext: '在真实的房间里，这个共识就定下了议题。',
    near: '几乎达成一致。',
    nearNext: '在真实的房间里，点一下就能定下来。',
    split: '还没有达成一致。',
    splitNext: '在真实的房间里，先由出最低牌和最高牌的人说明理由，然后大家重新投票。',
    talkNext: '在真实的房间里，大家讨论之后重新投票。',
    noEstimate: '这一轮没有估算。',
    start: {
      text: '开一张真正的牌桌',
      href: chromeZh.start.href,
    },
    skip: '跳过这一轮：开一张真正的牌桌',
    note: '免费、开源、无需注册。',
    free: '依然无需注册。',
    next: '下一个议题',
    again: '再玩一次',
    sound: '声音',
  },
  languages: '语言',
  start: chromeZh.start,
  join: {
    heading: '有链接？加入房间',
    label: '房间',
    hint: '粘贴邀请链接，或输入房间的六位数字号码或名称。',
    submit: '加入房间',
    invalid: '这不是房间链接、号码或名称。请检查后重试。',
  },
  back: {
    heading: '返回 …',
    all: '你在此设备上打开过的房间',
    href: '/room',
  },
  round: {
    heading: '同一张牌桌，换成你的团队',
    description: '从这个页面到一个确定的估算，只需三步。',
    steps: [
      {
        title: '开一张牌桌',
        text: '点一下就能入座，并复制邀请链接。',
      },
      {
        title: '分享链接',
        text: '团队成员打开链接，输入名字即可。任何浏览器都行，手机也可以。',
      },
      {
        title: '投票，然后亮牌',
        text: '大家都准备好时亮牌，或者让最后一票自动开始一个简短的倒计时。',
      },
    ],
  },
  open: {
    heading: '不必轻信，自己核实',
    description: '我们没有客户 logo 可展示。这里的每一条，你都可以自己核实。',
    items: [
      {
        claim: 'AGPLv3 开源',
        fact: '房间、API 和数据库配置全部公开，一行不落。',
        link: {
          text: 'GitHub 上的源代码',
          href: 'https://github.com/jkrumm/free-planning-poker',
        },
      },
      {
        claim: '可以自己运行',
        fact: '一个 compose 文件就能在你自己的服务器上启动房间、API 和 PostgreSQL。',
        link: {
          text: '自行部署',
          href: '/self-hosting',
        },
      },
      {
        claim: '没有 Cookie，没有横幅',
        fact: '访问量由不使用 Cookie 的 Umami 统计。历史记录只按编号识别座位，从不记名字。',
        link: {
          text: '隐私说明，通俗易懂',
          href: '/privacy',
        },
      },
      {
        claim: '亮牌前看不到任何投票',
        fact: '服务器扣下每一张牌，连浏览器的网络面板也无法提前看到。',
        link: {
          text: '隐藏投票的代码',
          href: 'https://github.com/jkrumm/free-planning-poker/blob/master/packages/room-core/src/project.ts',
        },
      },
    ],
  },
  free: {
    heading: '免费版就是完整的产品',
    description: '全部内容，以及它的边界。',
    rows: [
      {
        what: '价格',
        detail: '免费，没有试用期，没有广告。',
      },
      {
        what: '轮数和房间',
        detail: '都不设上限。',
      },
      {
        what: '每个房间的人数',
        detail: '30 名玩家，另加 20 名观众。',
      },
      {
        what: '账号',
        detail: '不需要。每个人输入一个名字即可。',
      },
      {
        what: '牌组',
        detail: 'Fibonacci、改良 Fibonacci、T 恤尺码和 2 的幂，并带有弃权牌和休息牌。',
      },
      {
        what: '议题',
        detail: '可以手动输入、粘贴列表，或拖入项目管理工具的 CSV 导出文件：每个房间最多 200 个。',
      },
      {
        what: '暂不支持',
        detail: 'Jira 应用，以及发往 Slack 或 Teams 的 webhook。路线图会说明接下来做什么。',
      },
      {
        what: '谁来付费',
        detail: '维护者本人，以及捐赠。',
      },
    ],
    roadmap: {
      text: '路线图',
      href: '/roadmap',
    },
  },
  questionsTitle: '团队开始之前常问的问题',
  questions: [
    {
      question: '这个页面上的一轮是真实的房间吗？',
      answer: '这是真实的牌桌，配三个机器人，在你的浏览器里运行。你选的牌不会离开这个页面。',
    },
    {
      question: 'Free Planning Poker 真的免费吗？',
      answer: '是的。所有功能都免费，轮数和房间数不设上限，没有广告。没有付费版，代码开源。',
    },
    {
      question: '需要账号吗？',
      answer: '不需要。打开房间并分享链接，每个人输入一个名字即可，别无其他要求。',
    },
    {
      question: '一个房间能容纳多少人？',
      answer: '最多 30 名玩家和 20 名观众。主持会议的人可以以观众身份旁观。',
    },
    {
      question: '房间可以设为私密吗？',
      answer: '可以。用密码锁定房间。邀请链接里带有密码；只知道房间号或名称的人需要手动输入。',
    },
    {
      question: '它会记录我的哪些信息？',
      answer:
        '访问量由不使用 Cookie 的 Umami 统计。投票、姓名、房间和密码从不进入统计数据，历史记录只按编号识别座位。',
    },
  ],
  demo: {
    room: 'Team Alpha',
    you: '你',
    topics: ['修正欢迎邮件里的错别字', '把冲刺报告导出为 CSV', '用 Google 账号登录'],
  },
  band: {
    title: '把你的团队带到牌桌前。',
  },
}
