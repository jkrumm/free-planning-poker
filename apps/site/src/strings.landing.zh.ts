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
    '面向敏捷团队的免费规划扑克：开一张牌桌，分享链接，秘密投票，一起亮牌。无需账号，轮数不限，开源。',
  hero: {
    eyebrow: '免费开源的规划扑克',
    title: '找到整个团队都认同的估算',
    description: '为远程和混合团队而做，打开浏览器就能用。在下面玩一轮试试。',
    noSignup: '无需注册。',
  },
  play: {
    label: '一张可以试玩的演示牌桌',
    turn: '轮到你了：选出你的牌。',
    voted: '所有人都已投票。用「{reveal}」把牌翻开。',
    spread: '差距很大。先讨论，再重新投票。',
    second: '第二轮，讨论之后。再选一次你的牌。',
    agreed: '两轮，一个估算。',
    apart: '仍有分歧。在真正的牌桌上，你们会再讨论一次。',
    replay: '再玩一次',
  },
  languages: '语言',
  start: {
    text: '开一张牌桌',
    href: '/room/new',
  },
  join: {
    door: '加入牌桌',
    label: '链接、房间号或名称',
    hint: '粘贴邀请链接，或输入房间的六位数字号码或名称。',
    submit: '加入房间',
    invalid: '这不是房间链接、号码或名称。请检查后重试。',
  },
  back: {
    heading: '返回',
    all: '你在此设备上打开过的房间',
    href: '/room',
  },
  walk: {
    heading: '一轮，从头到尾',
    steps: [
      {
        title: '邀请',
        text: '开一张牌桌，你就已入座，邀请链接也已复制。把它粘贴到团队的聊天里。',
      },
      {
        title: '投票',
        text: '每个人秘密选一张牌。牌桌只显示谁投了票，从不显示投了什么，直到最后一张牌落下。',
      },
      {
        title: '亮牌',
        text: '所有牌一起翻开，牌桌显示它们的平均值。当所有牌一致时，议题就已决定。',
      },
    ],
    more: {
      text: '文档中一轮的每一步',
      href: '/docs/rounds',
    },
  },
  hidden: {
    heading: '为什么牌要扣着',
    text: '第一个说出口的数字会牵动之后的每一个估算。扣着的牌让每个估算都是你自己的，所以亮牌时显示的是团队真正的想法。',
    loud: {
      label: '说出口',
      note: '所有人都跟着第一个数字走。',
    },
    down: {
      label: '扣着出牌',
      note: '有两个人看到了其他人忽略的东西。',
    },
    server: '隐藏就是隐藏：服务器在亮牌前扣住每一张牌，就连浏览器的网络面板也看不到提前的投票。',
  },
  trust: {
    heading: '你可以核实的事实',
    items: [
      {
        label: '许可证',
        fact: 'AGPLv3',
        text: '开源，每一行都是：房间、API 和这个页面。',
        link: {
          text: 'GitHub 上的源代码',
          href: 'https://github.com/jkrumm/free-planning-poker',
        },
      },
      {
        label: '你的数据',
        fact: '不用 Cookie',
        text: 'Umami 统计访问量时不设 Cookie。历史记录只按编号认座位，从不按名字。',
        link: {
          text: '存储了什么',
          href: '/privacy',
        },
      },
      {
        label: '语言',
        fact: '六种语言',
        text: '房间支持英语、德语、西班牙语、法语、中文和巴西葡萄牙语。',
        link: {
          text: '房间中的语言',
          href: '/docs/languages',
        },
      },
      {
        label: '托管',
        fact: '一个 compose 文件',
        text: '在你自己的服务器上运行房间、API 和 PostgreSQL。',
        link: {
          text: '自行托管',
          href: '/self-hosting',
        },
      },
    ],
  },
  depth: {
    heading: '为真正的冲刺规划而做',
    description: '团队在第一轮之后需要的东西。',
    items: [
      {
        title: '所有常用牌组',
        text: '斐波那契、改良斐波那契、T 恤尺码和二的幂。尺码对应到数字，每个结果都可比较。',
      },
      {
        title: '整个团队都有座位',
        text: '随着牌桌坐满，座位会逐级变小；观众只看不投；离开的人从不耽误亮牌。',
      },
      {
        title: '议题队列',
        text: '把冲刺的议题排好队，点一下就进入下一个议题。',
      },
      {
        title: '在手机上同样顺手',
        text: '牌桌竖着摆放，你的手牌在底部，拇指就能够到。',
      },
      {
        title: '你的轮次统计',
        text: '房间多久达成一致、哪些牌胜出、牌相差多远。',
      },
      {
        title: '会等你的座位',
        text: '刷新、手机休眠或服务器更新，都不会让你失去座位或投票。',
      },
    ],
  },
  free: {
    heading: '免费，以及它的边界',
    description: '每个团队得到的都是同一张牌桌。这是它的全部限制。',
    rows: [
      {
        what: '价格',
        limit: '零。没有付费方案。',
      },
      {
        what: '轮数和房间',
        limit: '不限',
      },
      {
        what: '玩家',
        limit: '每个房间 {players} 人，另加 {spectators} 名观众',
      },
      {
        what: '队列中的议题',
        limit: '同时最多 {topics} 个',
      },
      {
        what: '任务工具集成',
        limit: '没有。把列表或 CSV 导出粘贴到队列中即可。',
      },
    ],
  },
  questionsTitle: '团队开始之前常问的问题',
  questions: [
    {
      question: 'Free Planning Poker 真的免费吗？',
      answer: '是的。所有功能都免费，轮数和房间数不设上限，没有广告。没有付费版，代码开源。',
    },
    {
      question: '需要账号吗？',
      answer: '不需要。打开房间并分享链接，每个人输入一个名字即可，别无其他要求。',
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
    room: '阿尔法团队',
    topic: '按客户编号搜索',
    queue: ['将冲刺报告导出为 CSV', '设置页面的深色模式'],
    you: '你',
    slug: 'team-alpha',
  },
  band: {
    title: '你的下一次估算，从这张牌桌开始',
    figure: '页面顶部的那张牌桌，第二轮之后。',
  },
}
