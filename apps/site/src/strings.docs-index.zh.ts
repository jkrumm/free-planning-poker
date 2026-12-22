// The words of the documentation index at /zh/docs in Simplified Chinese, in the terms of docs/v9/glossary-i18n.md, with
// the groups and slugs of the English index (strings.docs-index.ts); change them together. A draft until a speaker has
// read it (data/landing-languages.ts).
import { article } from './strings.frame.zh.ts'
import type { DocsIndexWords } from './strings.docs-index.ts'

export const words: DocsIndexWords = {
  title: '文档',
  description: 'Free Planning Poker 的使用说明：开房间、玩一轮、管理房间，以及出问题时怎么办。',
  lead: 'Free Planning Poker 怎么用，一个功能一页。初次使用？先读第一页，再读你需要的那一组。',
  start: { label: '从这里开始', more: '阅读第一页' },
  pages: (count) => `${count} 页`,
  contributors: article.docs.contributors,
  contributorsHref: article.docs.contributorsHref,
  built: '房间的构建方式，规则和模拟器都可以动手试（英文）。',
  groups: [
    {
      id: 'start',
      icon: 'door',
      title: '开一个房间',
      text: '创建房间、再次找到它，并给它起名。',
      pages: ['new-room', 'your-rooms', 'room-names'],
    },
    {
      id: 'play',
      icon: 'cards',
      title: '玩一轮',
      text: '牌桌、轮次和议题，从第一张牌到最终值。',
      pages: ['table', 'rounds', 'topics', 'summary', 'insights'],
    },
    {
      id: 'room',
      icon: 'sliders',
      title: '管理房间',
      text: '谁能进来、房间怎么运转、外观如何。',
      pages: ['invite-and-lock', 'settings', 'light-and-dark', 'languages', 'join-and-leave'],
    },
    {
      id: 'help',
      icon: 'life',
      title: '遇到问题时',
      text: '连接、错误，以及如何告诉我们。',
      pages: ['connection', 'feedback'],
    },
  ],
}
