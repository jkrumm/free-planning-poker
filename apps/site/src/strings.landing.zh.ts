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
    analytics: {
      text: 'Analytics',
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
  motion: { pause: '暂停动效', play: '播放动效' },
  hero: {
    title: 'Free Planning Poker',
    text: '几秒钟内和团队估算故事点。无需注册，没有广告，开源。',
    hint: '在下方选一张牌，和三位队友玩一轮。',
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
    title: '房间能做什么',
    text: '从第一张牌到 CSV 导出文件。',
    result: {
      title: '结果卡片',
      text: '谁出了哪张牌、平均值，谁先说明。',
    },
    phone: {
      title: '手机可用',
      text: '选一张牌，就在这里玩一轮。',
    },
    tracker: {
      title: '从工具导入议题',
      text: '粘贴工单编号或链接，或导入 Jira、Linear、GitHub、Azure DevOps 的 CSV，编号和链接都保留。',
      items: ['FPP-214 支付重试', 'FPP-215 发票 PDF', 'FPP-216 SSO 登录', 'FPP-217 深色模式'],
      note: '结果复制带走：Markdown 或 CSV。',
      link: { text: '如何添加议题', href: '/docs/topics' },
    },
    reactions: { title: '表情回应', text: '向队友或牌桌扔表情。' },
    lock: { title: '密码房间', text: '用密码锁房，邀请链接自带密码。', label: '密码' },
    decks: {
      title: '灵活的牌组',
      text: '斐波那契、T 恤尺码、2 的幂，或自定义牌。',
      names: ['斐波那契', 'T 恤尺码', '2 的幂'],
    },
    more: [
      { time: '0:42', title: '计时器与自动亮牌', text: '按时结束，自动亮牌。' },
      { title: '观众', text: '只看不出牌。' },
      { title: '决定最终值', text: '敲定估算。' },
      { title: '统计分析', text: '每场轮数、共识和跨度。' },
      { title: '导出与复制', text: '复制为 Markdown 或导出 CSV。' },
    ],
    languages: { title: '六种语言', text: '房间随各人浏览器语言。' },
  },
  privacy: {
    title: '保护你的隐私',
    text: '无需账号，没有广告，我们不设置 Cookie，亮牌前牌不离开服务器。',
    policy: { text: '隐私政策', href: '/privacy' },
    source: { text: 'GitHub 源代码', href: 'https://github.com/jkrumm/free-planning-poker' },
    items: [
      { icon: 'user', title: '无需注册', text: '开房间，分享链接。' },
      { icon: 'cookie', title: '我们不设置 Cookie', text: '所以没有弹窗。' },
      { icon: 'ban', title: '没有广告', text: '不出售你的注意力。' },
      { icon: 'eye', title: '暗中投票', text: '亮牌前牌不离开服务器。' },
      { icon: 'code', title: '开源', text: '代码全部公开在 GitHub。' },
    ],
  },
  guide: {
    title: '规划扑克指南',
    text: '故事点和规划扑克如何帮团队达成一致。',
    link: { text: '阅读指南', href: '/guide' },
    chapters: [
      { text: '一轮的每一步', href: '/guide#a-planning-poker-round-step-by-step' },
      { text: '牌组与刻度', href: '/guide#decks-and-scales' },
      { text: '故事点，以及为什么不用小时', href: '/guide#story-points-and-why-not-hours' },
      { text: '跨度意味着什么', href: '/guide#what-a-spread-means' },
      { text: '远程规划扑克', href: '/guide#remote-planning-poker' },
    ],
  },
  contact: {
    title: '联系我们',
    text: '反馈或问题，我们都会阅读。',
    ways: [
      {
        icon: 'mail',
        text: '给我们写信',
        note: '真人回复',
        href: '/contact',
      },
      {
        icon: 'code',
        text: '提交 issue',
        note: '在 GitHub 上报错或提需求',
        href: 'https://github.com/jkrumm/free-planning-poker/issues',
      },
      {
        icon: 'map',
        text: '查看路线图',
        note: '下一步和最新发布',
        href: '/roadmap',
      },
    ],
  },
  compare: {
    heading: '免费版对比',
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
  close: {
    title: '下一次估算从这里开始',
    text: '点一下，分享一个链接。',
  },
}
