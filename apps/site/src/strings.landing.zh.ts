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
  builtWith: '构建于 {basalt} 与 {rollhook}',
  backToTop: '返回顶部',
  vs: {
    indexTitle: '产品对比',
    href: '/vs',
  },
}

export const landingZh: LandingWords = {
  description:
    'Free-Planning-Poker.com：简单估算故事点。分享链接即可估算，无需注册，轮数不限，开源。',
  motion: { pause: '暂停动效', play: '恢复动效' },
  hero: {
    mark: 'Free-Planning-Poker.com',
    line: '简单估算你的故事点',
    text: '分享链接即可估算。无需注册，轮数不限。',
  },
  proof: {
    users: '用户',
    estimates: '估算次数',
    caption: '全球敏捷团队的共同选择',
  },
  start: chromeZh.start,
  join: {
    heading: '收到邀请？加入房间',
    label: '链接、房间号或名称',
    hint: '粘贴邀请链接，或输入房间的六位号码或名称。',
    submit: '加入房间',
    invalid: '这不是房间链接、号码或名称。请检查后重试。',
  },
  back: {
    heading: '返回 …',
    all: '你在此设备上打开过的房间',
    href: '/room',
  },
  live: {
    tag: '实时演示',
    auto: {
      label: '演示',
      line: '它会自行运行，直到你动手为止。',
      take: '入座',
    },
  },
  game: {
    topicOf: '第 {no} 个议题，共 {count} 个',
    pick: '选一张牌来投票。',
    agreed: '这就是完整的一轮。',
    agreedNext: '你的团队在任何浏览器里都能进入这同一张牌桌。',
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
  play: { first: '重放这一轮', again: '再重放一次' },
  languages: '语言',
  features: {
    title: '房间能做什么',
    text: '一张牌桌，细化所需的一切，无需设置。',
    result: {
      title: '结果卡片',
      text: '谁出了哪张牌、平均值，以及谁先说明。',
    },
    link: {
      title: '一个链接，让全队入座',
      text: '无需账号。开房间，发链接，大家就进来了。',
      host: 'free-planning-poker.com',
      path: '/room/',
      room: 'team-alpha',
    },
    decks: {
      title: '适合每个团队的牌组',
      text: 'Fibonacci、修正斐波那契、T 恤尺码、2 的幂，或自定义数值。每套牌都有 ? 和休息牌。',
      names: ['Fibonacci', '修正斐波那契', 'T 恤尺码', '2 的幂'],
    },
    topics: {
      title: '议题，如果你需要',
      text: '一轮无需议题。输入一个，或粘贴一份列表。',
      items: ['结账重试', '发票 PDF', '未命名议题'],
    },
    reactions: {
      title: '表情回应',
      text: '向队友或牌桌扔一个表情。',
    },
    lock: {
      title: '密码房间',
      text: '用密码锁定房间。邀请链接里自带密码。',
      label: '密码',
      sample: 'orbit-4821',
    },
    spectators: {
      title: '观众',
      text: '不出牌，只看牌桌。再投一次，一步即可。',
    },
    timer: {
      title: '计时器与自动亮牌',
      text: '一轮按时结束，牌自行翻开。',
      time: '0:42',
    },
    languages: {
      title: '六种语言',
      text: '房间跟随每个人的浏览器语言。',
    },
  },
  deck: {
    title: '制作你自己的牌组',
    text: '最多 20 张牌。每张牌是一个数字，或不超过 8 个字符的名称加数字。统计只比较数字。',
    field: '你自己的牌组',
    examples: [
      { name: '水果', typed: '🫐=1 🍒=2 🍎=3 🥥=5 🍍=8 🍉=13' },
      { name: '动物', typed: '🐭=1 🐰=2 🐶=3 🐴=5 🐘=8 🐋=13' },
    ],
  },
  devices: {
    title: '每种设备都能用',
    text: '手机、平板或笔记本：牌桌适配屏幕，一个房间最多 30 人。',
    figure: '30',
    figureText: '人同坐一张牌桌',
  },
  tickets: {
    title: '接入你的规划工具',
    text: '从 Jira、Linear、Azure DevOps 或 GitHub 导入工单，再带回估算。',
    from: '工单来自',
    tools: ['Jira', 'Linear', 'Azure DevOps', 'GitHub'],
    in: {
      title: '粘贴或导入',
      text: '每行粘贴一个工单编号或链接，或拖入工具导出的 CSV。编号和链接随议题保留。',
      items: ['FPP-214 结账重试', 'FPP-215 发票 PDF', 'FPP-216 SSO 登录', 'FPP-217 深色模式'],
    },
    out: {
      title: '复制或导出',
      text: '每个议题及其最终值：复制为 Markdown，或导出为 CSV。',
      formats: ['Markdown', 'CSV'],
      rows: [
        { key: 'FPP-214', value: '5' },
        { key: 'FPP-215', value: '3' },
        { key: 'FPP-216', value: '8' },
      ],
    },
    planned: {
      flag: '计划中',
      text: 'Jira 和 Linear 连接将在上线后推出。',
    },
  },
  open: {
    title: '开源与隐私',
    text: '代码全部在 GitHub 上公开。无需账号，没有广告，我们不设置 Cookie，亮牌前牌不离开服务器。',
    items: [
      { icon: 'code', title: '开源', text: '代码在 GitHub 上以 AGPL-3.0 许可证公开。' },
      { icon: 'map', title: '自行运行', text: '在自己的服务器上托管一份副本。' },
      { icon: 'user', title: '无需账号', text: '开一个房间，分享链接即可。' },
      { icon: 'cookie', title: '我们不设置 Cookie', text: '无需接受，所以没有弹窗。' },
      { icon: 'eye', title: '暗中投票', text: '亮牌前牌不离开服务器。' },
      { icon: 'ban', title: '没有广告', text: '页面上没有任何东西在出售你的注意力。' },
    ],
    links: [
      { text: 'GitHub 源代码', href: 'https://github.com/jkrumm/free-planning-poker' },
      { text: '自行部署', href: '/self-hosting' },
      { text: '隐私政策', href: '/privacy' },
    ],
  },
  guide: {
    title: '规划扑克指南',
    text: '故事点和规划扑克如何帮助团队就估算达成一致。',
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
    title: '联系我',
    text: '反馈、问题或你想要的功能，每条消息我都会读。',
    ways: [
      {
        icon: 'mail',
        text: '给我写信',
        note: '联系表单，由我本人回复',
        href: '/contact',
      },
      {
        icon: 'code',
        text: '提交 issue',
        note: 'GitHub 上的 bug 或功能需求',
        href: 'https://github.com/jkrumm/free-planning-poker/issues',
      },
      {
        icon: 'map',
        text: '查看路线图',
        note: '即将发布与刚刚发布的内容',
        href: '/roadmap',
      },
    ],
  },
  compare: {
    heading: '免费版对比',
    columns: {
      tool: '工具',
      account: '账号',
      rounds: '轮数',
      ads: '广告',
      cookies: 'Cookie',
      seats: '每个房间的人数',
    },
    ours: {
      account: '不需要',
      rounds: '不限',
      ads: '无',
      cookies: '我们不设置',
      seats: '30 人',
    },
    tools: {
      kollabe: {
        account: '加入无需账号',
        rounds: '每月 4 次会议',
        ads: '无广告',
        cookies: '有，Microsoft Clarity',
        seats: '10',
      },
      parabol: {
        account: '开始需注册',
        rounds: '每月 10 次会议',
        ads: '未说明',
        cookies: '有，第三方跟踪',
        seats: '未说明每房间人数',
      },
      planitpoker: {
        account: '可选',
        rounds: '不限',
        ads: '未说明',
        cookies: '会话 Cookie',
        seats: '7',
      },
      'planning-poker-online': {
        account: '不需要',
        rounds: '每局 9 轮',
        ads: '未说明',
        cookies: '有，带提示条',
        seats: '不限',
      },
      'planningpoker-live': {
        account: '不需要',
        rounds: '每个房间 1 积分',
        ads: '初始积分带广告',
        cookies: '有，Google Analytics',
        seats: '不限',
      },
      scrumpokerplay: {
        account: '不需要',
        rounds: '未说明上限',
        ads: '未说明',
        cookies: '每个房间一个 Cookie',
        seats: '50',
      },
      theplanningpoker: {
        account: '不需要',
        rounds: '不限',
        ads: '未说明',
        cookies: '同意后启用 Google Analytics',
        seats: '30，含观众',
      },
    },
  },
  demo: {
    room: '阿尔法团队',
    you: '你',
    game: ['修正欢迎邮件里的错别字', '把冲刺报告导出为 CSV', '用 Google 账号登录'],
    topic: '结账：使用已保存的银行卡付款',
    queue: ['把冲刺报告导出为 CSV', '设置页面的深色模式'],
    topics: {
      result: '按客户编号搜索',
      phone: '面向新团队的入门邮件',
    },
  },
  close: {
    title: '分享链接，开始估算',
    text: '无需注册，轮数不限，开源。',
  },
}
