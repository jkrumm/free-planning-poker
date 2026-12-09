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
    '面向敏捷团队的免费规划扑克：打开房间、分享链接，大家一起估算故事点。无需账号，轮数不限，开源。',
  languages: '语言',
  hero: {
    eyebrow: '免费开源的规划扑克',
    title: '一起估算，几秒入座',
    description: '打开房间、分享链接、开始投票。无需账号，轮数不限，亮牌之前谁也看不到别人的牌。',
    figure: '房间进行中：六个人投票，亮牌后跨度为 3 到 13，第二轮一致选了 5。',
  },
  start: {
    text: '开始估算',
    href: '/room/new',
  },
  join: {
    heading: '加入房间',
    label: '链接、房间号或名称',
    hint: '粘贴邀请链接，或输入房间的六位数字号码或名称。',
    submit: '加入房间',
    invalid: '这不是房间链接、号码或名称。请检查后重试。',
  },
  back: {
    heading: '返回 …',
    all: '你在此设备上打开过的房间',
    href: '/room',
  },
  claims: {
    heading: '五项可以验证的承诺',
    description: '每一项都由产品的构造方式保证，而不是靠某个设置。',
    items: [
      {
        claim: '从本页到入座不到 10 秒',
        fact: '点一下“开始估算”，填一个名字，中间无需账号，也没有任何弹窗。',
      },
      {
        claim: '轮数和房间数不设上限，也没有广告',
        fact: '轮数和房间数无限，每个房间 30 名玩家，而其他产品的免费版通常只到 7 至 10 人。全部免费。',
      },
      {
        claim: '亮牌之前没有人能看到投票',
        fact: '即使在浏览器的网络面板里也看不到：服务器在亮牌前扣住每一张牌。',
      },
      {
        claim: '无账号、无 Cookie、无弹窗横幅，任何记录里都没有姓名',
        fact: '访问量由不使用 Cookie 的 Umami 统计。历史记录只按编号识别座位，从不按姓名。',
      },
      {
        claim: '刷新页面不会让你丢掉座位或投票',
        fact: '手机休眠或服务器更新版本也不会：你的座位会一直等你。',
      },
    ],
  },
  features: {
    heading: '真实产品，正在运行',
    description:
      '每一块都是产品自带的牌桌运行在模拟房间里，没有任何录制内容：没有视频，也没有截图。',
    reveal: {
      title: '亮牌即见跨度',
      text: '所有牌一起翻开，结果列出每张牌和出牌的人，所以最先看到的就是跨度。',
    },
    decks: {
      title: '每个团队都有合适的牌组',
      text: '斐波那契、修正斐波那契、T 恤尺码和 2 的幂。T 恤尺码对应斐波那契数字，所以每个结果都可以比较。',
      switch: '牌组',
      names: {
        fibonacci: '斐波那契',
        'modified-fibonacci': '修正',
        't-shirt': 'T 恤',
        'powers-of-two': '2 的幂',
      },
    },
    grow: {
      title: '从 3 个到 30 个座位',
      text: '房间人多时牌桌会换用更小的座位，不在场的座位绝不会拖住亮牌。',
    },
    insights: {
      title: '每一轮都带来统计分析',
      text: '一个包含十二个议题的示例房间：达成共识的频率和最终定下的牌，均由各轮结果算出。',
      agreed: '{rounds} 轮中 {agreed} 轮',
      summary: '{label}：{value}',
      topics: '{count, plural, other {# 个议题}}',
    },
    invite: {
      title: '锁定的房间，一个链接',
      text: '用密码锁定房间。邀请链接里带有密码，拿到链接的人直接进入。',
    },
  },
  round: {
    heading: '一轮是怎样进行的',
    description: '从本页到确定估算结果，只需四步。',
    step: '{no}. {title}',
    steps: [
      {
        title: '开一个房间',
        text: '点“开始估算”即刻入座，并复制邀请链接。',
      },
      {
        title: '分享链接',
        text: '团队成员打开链接并输入名字。无需账号，无需安装应用。',
      },
      {
        title: '投票',
        text: '每人选一张牌。亮牌之前谁也看不到别人的牌。',
      },
      {
        title: '亮牌并决定',
        text: '达成一致时议题自动定案。出现分歧时会标出投最低和最高的人，一键定值或重新投票。',
      },
    ],
  },
  open: {
    heading: '开源，可以自己运行',
    text: 'Free Planning Poker 以 AGPLv3 开源。房间、API 和数据库用一个 compose 文件就能在你自己的服务器上运行。',
    repository: {
      text: 'GitHub 上的源代码',
      href: 'https://github.com/jkrumm/free-planning-poker',
    },
    selfHosting: {
      text: '用一个 compose 文件自行部署',
      href: '/self-hosting',
    },
    licence: {
      text: '许可证',
      href: '/imprint#license',
    },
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
      question: '一个房间能容纳多少人？',
      answer: '最多 30 名玩家和 20 名观众。主持会议的人可以以观众身份旁观。',
    },
    {
      question: '亮牌前会有人看到我的投票吗？',
      answer: '不会。服务器在亮牌前一直隐藏每张牌，即使打开浏览器的网络面板也看不到别人投了什么。',
    },
    {
      question: '房间可以设为私密吗？',
      answer: '可以。用密码锁定房间。邀请链接里带有密码；只知道房间号或名称的人需要手动输入。',
    },
    {
      question: '能部署到我们自己的服务器上吗？',
      answer: '能。一个 compose 文件即可启动房间、API 和 PostgreSQL。自行部署页面列出了命令。',
    },
    {
      question: '它会记录我的哪些信息？',
      answer:
        '访问量由不使用 Cookie 的 Umami 统计。投票、姓名、房间和密码从不进入统计数据，历史记录只按编号识别座位。',
    },
  ],
  demo: {
    room: '阿尔法团队',
    topic: '结账：使用已保存的银行卡支付',
    queue: ['将冲刺报告导出为 CSV', '设置页面的深色模式'],
    topics: {
      reveal: '按客户编号搜索',
      grow: '季度规划：支付团队',
      decks: '新团队的入门邮件',
      invite: '应用内的版本更新说明',
    },
    slug: 'team-alpha',
    password: 'orbit-42',
  },
  band: {
    title: '下一次估算从这里开始',
    text: '一次点击、一个分享链接，无需账号。',
  },
}
