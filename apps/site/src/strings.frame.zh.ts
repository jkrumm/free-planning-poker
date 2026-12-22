// The frame and the article pages in Simplified Chinese, in the terms of docs/v9/glossary-i18n.md. The header and footer
// words are the Chinese landing page's (strings.landing.zh.ts).
import type { ArticleWords } from './strings.frame.ts'

export const article: ArticleWords = {
  titleSuffix: ' | Free Planning Poker',
  questionsHeading: '常见问题',
  updatedLabel: '更新于',
  byline: { author: '作者 {name}', readingTime: '阅读约 {minutes} 分钟' },
  onThisPage: '本页内容',
  breadcrumbHome: '首页',
  sectionNames: {
    guides: '指南',
    glossary: '术语表',
    vs: '产品对比',
    blog: '博客',
    docs: '文档',
  },
  relatedTerms: '相关术语',
  inTheGuide: '指南中的相关内容',
  moreGuides: '延伸阅读',
  pillarGuide: '规划扑克详解：完整指南',
  article: {
    guideNav: '指南',
    startHere: '从这里开始',
    draft: '草稿',
    guidesDescription:
      '规划扑克指南及深入页面：用哪种牌组、故事点还是小时、跨度大意味着什么、远程团队和大团队怎么估。',
    blogTitle: '博客',
    blogDescription: '关于团队怎么玩规划扑克，以及 Free Planning Poker 有哪些变化的文章。',
    blogHeading: '团队估算笔记',
    guidesHeading: '规划扑克指南',
    glossaryHeading: '规划扑克术语表',
    vsHeading: 'Free Planning Poker 产品对比',
    action: '开房间、发链接、投票。',
    readNext: '接下来阅读',
    figures: {
      split: '一轮分歧：亮出 3、5、8 和 13。',
      agreement: '达成共识：24 名玩家全部出了 8。',
      result: '一轮的结果卡片。',
      voting: '进行中的一轮：八名玩家中四人已投票。',
    },
  },
  docs: {
    contributors: '要改代码？面向贡献者的文档在仓库里（英文）。',
    contributorsHref: 'https://github.com/jkrumm/free-planning-poker/blob/master/docs/README.md',
    neighboursLabel: '其他页面',
    previous: '上一页',
    next: '下一页',
    all: '全部页面',
  },
  search: {
    label: '搜索',
    placeholder: '搜索文档、指南和文章',
    closeLabel: '关闭搜索',
    allLabel: '全部',
    typeLabels: {
      docs: '文档',
      guide: '指南',
      blog: '博客',
      glossary: '术语表',
      vs: '产品对比',
    },
    emptyLabel: '没有匹配的页面。',
    resultsLabel: '搜索结果',
    loadingLabel: '搜索中',
    errorLabel: '无法加载搜索。',
  },
  vs: {
    ourName: 'Free Planning Poker',
    toolSite: '{tool} 官方网站',
    href: '/vs',
    indexTitle: '产品对比',
    indexDescription:
      'Free Planning Poker 与团队常拿来比较的工具：各自官网怎么说，附读取日期和页面链接。',
    checked: '核对日期：{day}',
    checkedNote:
      '以下关于 {tool} 的每一项，都在标注日期从 {tool} 自己的页面读取，每行附该页面链接。Free Planning Poker 一栏描述 9.0.0 版。',
    caption: '{tool} 的自述，以及 Free Planning Poker 在同一点上的做法',
    topicHeading: '项目',
    aheadHeading: '领先',
    even: '持平',
    readOn: '读取日期',
  },
  languages: '语言',
  glossaryIndex: {
    title: '术语表',
    description: '团队估算时常查的术语简明定义：故事点、斐波那契数列、跨度、共识等。',
  },
  feed: {
    title: 'Free Planning Poker 博客',
    description: '来自 Free Planning Poker 项目的文章。',
  },
}
